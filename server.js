import express from "express";
import Stripe from "stripe";
import Database from "better-sqlite3";

const app = express();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const db = new Database("aetherlink.db");

db.exec(`
  CREATE TABLE IF NOT EXISTS payment_intents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    checkout_request_id TEXT NOT NULL UNIQUE,
    merchant_request_id TEXT,
    provider TEXT NOT NULL DEFAULT 'mpesa',
    plan_key TEXT NOT NULL,
    email TEXT,
    phone TEXT NOT NULL,
    amount_kes INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    mpesa_receipt TEXT,
    result_code INTEGER,
    result_desc TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS subscriptions (
    email TEXT PRIMARY KEY,
    plan_key TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'active',
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

const PLANS = {
  starter: { name: "AetherLink Starter", usdCents: 0, kes: 0 },
  pro: { name: "AetherLink Professional", usdCents: 2900, kes: 3800 },
  enterprise: { name: "AetherLink Enterprise", usdCents: 9900, kes: 12900 }
};

function normalizePhone(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  if (digits.startsWith("0") && digits.length === 10) return `254${digits.slice(1)}`;
  return digits;
}

app.post(
  "/api/webhooks/stripe",
  express.raw({ type: "application/json" }),
  (req, res) => {
    const sig = req.headers["stripe-signature"];
    let event;
    try {
      event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
    } catch (err) {
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    if (event.type === "checkout.session.completed") {
      const session = event.data.object;
      const email = session.metadata?.email;
      const plan = session.metadata?.plan;
      if (email && plan) {
        db.prepare(`
          INSERT INTO subscriptions (email, plan_key, status, updated_at)
          VALUES (?, ?, 'active', CURRENT_TIMESTAMP)
          ON CONFLICT(email) DO UPDATE SET
            plan_key = excluded.plan_key,
            status = 'active',
            updated_at = CURRENT_TIMESTAMP
        `).run(email, plan);
      }
    }
    res.json({ received: true });
  }
);

app.use(express.json());
app.use(express.static("."));

app.post("/api/payments/card/checkout", async (req, res) => {
  const { plan, email } = req.body || {};
  const tier = PLANS[plan];
  if (!tier || !email) return res.status(400).json({ error: "Invalid plan or email" });
  if (tier.usdCents === 0) return res.json({ url: "/?plan=starter" });

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer_email: email,
    line_items: [{
      price_data: {
        currency: "usd",
        product_data: { name: tier.name },
        unit_amount: tier.usdCents,
        recurring: { interval: "month" }
      },
      quantity: 1
    }],
    metadata: { plan, email },
    success_url: `${process.env.APP_URL}/?paid=1`,
    cancel_url: `${process.env.APP_URL}/?canceled=1`
  });

  res.json({ url: session.url });
});

async function getDarajaToken() {
  const auth = Buffer.from(
    `${process.env.MPESA_CONSUMER_KEY}:${process.env.MPESA_CONSUMER_SECRET}`
  ).toString("base64");
  const r = await fetch(
    "https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials",
    { headers: { Authorization: `Basic ${auth}` } }
  );
  const data = await r.json();
  return data.access_token;
}

app.post("/api/payments/mpesa/stk-push", async (req, res) => {
  const { plan, phone, email } = req.body || {};
  const tier = PLANS[plan];
  const normalizedPhone = normalizePhone(phone);
  if (!tier || !normalizedPhone) return res.status(400).json({ error: "Invalid plan or phone" });

  const timestamp = new Date().toISOString().replace(/[-:TZ.]/g, "").slice(0, 14);
  const shortcode = process.env.MPESA_SHORTCODE;
  const passkey = process.env.MPESA_PASSKEY;
  const password = Buffer.from(`${shortcode}${passkey}${timestamp}`).toString("base64");
  const amount = Math.max(1, tier.kes);

  const token = await getDarajaToken();
  const stkRes = await fetch(
    "https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest",
    {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        BusinessShortCode: shortcode,
        Password: password,
        Timestamp: timestamp,
        TransactionType: "CustomerPayBillOnline",
        Amount: amount,
        PartyA: normalizedPhone,
        PartyB: shortcode,
        PhoneNumber: normalizedPhone,
        CallBackURL: `${process.env.PUBLIC_WEBHOOK_URL}/api/payments/mpesa/callback`,
        AccountReference: email || plan,
        TransactionDesc: `AetherLink ${plan}`
      })
    }
  );
  const data = await stkRes.json();

  if (stkRes.ok && data.CheckoutRequestID) {
    db.prepare(`
      INSERT INTO payment_intents (
        checkout_request_id, merchant_request_id, plan_key, email, phone, amount_kes, status
      ) VALUES (?, ?, ?, ?, ?, ?, 'pending')
    `).run(data.CheckoutRequestID, data.MerchantRequestID || null, plan, email || null, normalizedPhone, amount);
  }

  res.status(stkRes.ok ? 200 : 400).json(data);
});

app.post("/api/payments/mpesa/callback", (req, res) => {
  const stk = req.body?.Body?.stkCallback;
  if (!stk?.CheckoutRequestID) return res.json({ ResultCode: 0, ResultDesc: "Accepted" });

  const existing = db
    .prepare("SELECT status, email, plan_key FROM payment_intents WHERE checkout_request_id = ?")
    .get(stk.CheckoutRequestID);

  if (!existing || existing.status === "paid") {
    return res.json({ ResultCode: 0, ResultDesc: "Accepted" });
  }

  const items = stk.CallbackMetadata?.Item || [];
  const receipt = items.find((i) => i.Name === "MpesaReceiptNumber")?.Value || null;
  const nextStatus = stk.ResultCode === 0 ? "paid" : stk.ResultCode === 1032 ? "cancelled" : "failed";

  const tx = db.transaction(() => {
    db.prepare(`
      UPDATE payment_intents
      SET status = ?, mpesa_receipt = ?, result_code = ?, result_desc = ?, updated_at = CURRENT_TIMESTAMP
      WHERE checkout_request_id = ?
    `).run(nextStatus, receipt, stk.ResultCode, stk.ResultDesc || null, stk.CheckoutRequestID);

    if (nextStatus === "paid" && existing.email) {
      db.prepare(`
        INSERT INTO subscriptions (email, plan_key, status, updated_at)
        VALUES (?, ?, 'active', CURRENT_TIMESTAMP)
        ON CONFLICT(email) DO UPDATE SET
          plan_key = excluded.plan_key,
          status = 'active',
          updated_at = CURRENT_TIMESTAMP
      `).run(existing.email, existing.plan_key);
    }
  });
  tx();

  res.json({ ResultCode: 0, ResultDesc: "Accepted" });
});

app.get("/api/payments/mpesa/status/:checkoutRequestId", (req, res) => {
  const row = db
    .prepare(`
      SELECT checkout_request_id, plan_key, status, mpesa_receipt, result_desc, updated_at
      FROM payment_intents
      WHERE checkout_request_id = ?
    `)
    .get(req.params.checkoutRequestId);
  if (!row) return res.status(404).json({ error: "Payment intent not found" });
  res.json(row);
});

app.listen(process.env.PORT || 3000);
