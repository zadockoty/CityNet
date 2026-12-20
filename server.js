import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";
import Stripe from "stripe";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY || "";
const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET || "";
const APP_URL = process.env.APP_URL || `http://localhost:${PORT}`;

const MPESA_CONSUMER_KEY = process.env.MPESA_CONSUMER_KEY || "";
const MPESA_CONSUMER_SECRET = process.env.MPESA_CONSUMER_SECRET || "";
const MPESA_SHORTCODE = process.env.MPESA_SHORTCODE || "";
const MPESA_PASSKEY = process.env.MPESA_PASSKEY || "";
const MPESA_CALLBACK_URL =
  process.env.MPESA_CALLBACK_URL || `${APP_URL}/api/payments/mpesa/callback`;
const MPESA_ENV = process.env.MPESA_ENV === "live" ? "live" : "sandbox";

const PLANS = {
  starter: { name: "City Net Starter", amountKes: 1000 },
  pro: { name: "City Net Pro", amountKes: 2500 },
  ultra: { name: "City Net Ultra", amountKes: 5000 },
};

const app = express();
const stripe = STRIPE_SECRET_KEY
  ? new Stripe(STRIPE_SECRET_KEY)
  : null;

// SQLite setup (Node 24 built-in node:sqlite)
const db = new DatabaseSync(path.join(__dirname, "citynet.db"));
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA busy_timeout = 5000;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS payment_intents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    checkout_request_id TEXT UNIQUE,
    provider TEXT NOT NULL,
    email TEXT,
    plan_key TEXT NOT NULL,
    amount_kes INTEGER NOT NULL,
    phone TEXT,
    status TEXT NOT NULL DEFAULT 'pending',
    mpesa_receipt TEXT,
    result_code TEXT,
    result_desc TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS subscriptions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    plan_key TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'active',
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`);

// Prepared statements (reused across requests)
const insertIntentStmt = db.prepare(`
  INSERT INTO payment_intents (
    checkout_request_id, provider, email, plan_key, amount_kes, phone, status
  ) VALUES (?, ?, ?, ?, ?, ?, ?)
`);

const getIntentByCheckoutIdStmt = db.prepare(`
  SELECT * FROM payment_intents WHERE checkout_request_id = ?
`);

const updateIntentStmt = db.prepare(`
  UPDATE payment_intents
  SET status = ?,
      mpesa_receipt = COALESCE(?, mpesa_receipt),
      result_code = ?,
      result_desc = ?,
      updated_at = CURRENT_TIMESTAMP
  WHERE checkout_request_id = ?
`);

const upsertSubStmt = db.prepare(`
  INSERT INTO subscriptions (email, plan_key, status, updated_at)
  VALUES (?, ?, 'active', CURRENT_TIMESTAMP)
  ON CONFLICT(email) DO UPDATE SET
    plan_key = excluded.plan_key,
    status = 'active',
    updated_at = CURRENT_TIMESTAMP
`);

// Stripe webhook needs raw body BEFORE express.json()
app.post(
  "/api/payments/stripe/webhook",
  express.raw({ type: "application/json" }),
  (req, res) => {
    if (!stripe || !STRIPE_WEBHOOK_SECRET) {
      return res.status(503).json({ ok: false, error: "Stripe webhook not configured" });
    }

    const sig = req.headers["stripe-signature"];
    let event;
    try {
      event = stripe.webhooks.constructEvent(req.body, sig, STRIPE_WEBHOOK_SECRET);
    } catch (err) {
      console.error("Stripe webhook signature failed:", err.message);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    if (event.type === "checkout.session.completed") {
      const session = event.data.object;
      const email = session.customer_details?.email || session.metadata?.email;
      const planKey = session.metadata?.plan_key || "starter";
      if (email) {
        db.exec("BEGIN IMMEDIATE");
        try {
          upsertSubStmt.run(email, planKey);
          db.exec("COMMIT");
        } catch (err) {
          try { db.exec("ROLLBACK"); } catch (_) {}
          console.error("Stripe subscription upsert failed:", err);
          return res.status(500).json({ ok: false });
        }
      }
    }

    return res.json({ received: true });
  }
);

app.use(express.json());
app.use(express.static(__dirname));

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "City Net", db: "node:sqlite" });
});

// Create Stripe Checkout Session
app.post("/api/payments/stripe/checkout", async (req, res) => {
  try {
    if (!stripe) {
      return res.status(503).json({ ok: false, error: "STRIPE_SECRET_KEY is not configured" });
    }

    const planKey = req.body?.planKey || "starter";
    const email = (req.body?.email || "").trim();
    const plan = PLANS[planKey];
    if (!plan) {
      return res.status(400).json({ ok: false, error: "Invalid planKey" });
    }

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: email || undefined,
      line_items: [
        {
          price_data: {
            currency: "kes",
            product_data: { name: plan.name },
            unit_amount: plan.amountKes * 100,
          },
          quantity: 1,
        },
      ],
      metadata: { plan_key: planKey, email },
      success_url: `${APP_URL}/?checkout=success`,
      cancel_url: `${APP_URL}/?checkout=cancel`,
    });

    return res.json({ ok: true, url: session.url, id: session.id });
  } catch (err) {
    console.error("Stripe checkout error:", err);
    return res.status(500).json({ ok: false, error: "Failed to create Stripe session" });
  }
});

// Daraja OAuth helper
async function getMpesaToken() {
  const baseUrl =
    MPESA_ENV === "live"
      ? "https://api.safaricom.co.ke"
      : "https://sandbox.safaricom.co.ke";
  const auth = Buffer.from(`${MPESA_CONSUMER_KEY}:${MPESA_CONSUMER_SECRET}`).toString("base64");
  const resp = await fetch(
    `${baseUrl}/oauth/v1/generate?grant_type=client_credentials`,
    { headers: { Authorization: `Basic ${auth}` } }
  );
  if (!resp.ok) {
    throw new Error(`Daraja token request failed (${resp.status})`);
  }
  const data = await resp.json();
  return { baseUrl, token: data.access_token };
}

function normalizePhone(phone = "") {
  const digits = String(phone).replace(/\D/g, "");
  if (digits.startsWith("0") && digits.length === 10) return `254${digits.slice(1)}`;
  if (digits.startsWith("254") && digits.length === 12) return digits;
  return digits;
}

// Initiate M-Pesa STK Push
app.post("/api/payments/mpesa/stk", async (req, res) => {
  try {
    const planKey = req.body?.planKey || "starter";
    const email = (req.body?.email || "").trim() || null;
    const phone = normalizePhone(req.body?.phone);
    const plan = PLANS[planKey];

    if (!plan) {
      return res.status(400).json({ ok: false, error: "Invalid planKey" });
    }
    if (!/^254\d{9}$/.test(phone)) {
      return res.status(400).json({ ok: false, error: "Use a valid 2547XXXXXXXX or 2541XXXXXXXX number" });
    }
    if (!MPESA_CONSUMER_KEY || !MPESA_CONSUMER_SECRET || !MPESA_SHORTCODE || !MPESA_PASSKEY) {
      return res.status(503).json({ ok: false, error: "M-Pesa credentials are not configured" });
    }

    const { baseUrl, token } = await getMpesaToken();
    const timestamp = new Date()
      .toISOString()
      .replace(/[-:TZ.]/g, "")
      .slice(0, 14);
    const password = Buffer.from(
      `${MPESA_SHORTCODE}${MPESA_PASSKEY}${timestamp}`
    ).toString("base64");

    const stkResp = await fetch(`${baseUrl}/mpesa/stkpush/v1/processrequest`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        BusinessShortCode: MPESA_SHORTCODE,
        Password: password,
        Timestamp: timestamp,
        TransactionType: "CustomerPayBillOnline",
        Amount: plan.amountKes,
        PartyA: phone,
        PartyB: MPESA_SHORTCODE,
        PhoneNumber: phone,
        CallBackURL: MPESA_CALLBACK_URL,
        AccountReference: "CityNet",
        TransactionDesc: plan.name,
      }),
    });

    const stkData = await stkResp.json();
    if (!stkResp.ok || !stkData.CheckoutRequestID) {
      return res.status(502).json({
        ok: false,
        error: stkData.errorMessage || stkData.ResponseDescription || "STK push rejected",
      });
    }

    insertIntentStmt.run(
      stkData.CheckoutRequestID,
      "mpesa",
      email,
      planKey,
      plan.amountKes,
      phone,
      "pending"
    );

    return res.json({
      ok: true,
      checkoutRequestId: stkData.CheckoutRequestID,
      customerMessage: stkData.CustomerMessage,
    });
  } catch (err) {
    console.error("M-Pesa STK error:", err);
    return res.status(500).json({ ok: false, error: "Failed to initiate M-Pesa payment" });
  }
});

// Check M-Pesa payment status
app.get("/api/payments/mpesa/status/:checkoutRequestId", (req, res) => {
  const row = getIntentByCheckoutIdStmt.get(req.params.checkoutRequestId);
  if (!row) {
    return res.status(404).json({ ok: false, error: "Payment intent not found" });
  }
  return res.json({ ok: true, intent: row });
});

// M-Pesa STK Callback (idempotent + BEGIN IMMEDIATE)
app.post("/api/payments/mpesa/callback", (req, res) => {
  const stk = req.body?.Body?.stkCallback;
  if (!stk?.CheckoutRequestID) {
    return res.status(400).json({ ok: false, error: "Invalid callback payload" });
  }

  const existing = getIntentByCheckoutIdStmt.get(stk.CheckoutRequestID);
  const items = stk.CallbackMetadata?.Item || [];
  const receiptItem = items.find((i) => i.Name === "MpesaReceiptNumber");
  const receipt = receiptItem?.Value ? String(receiptItem.Value) : null;
  const resultCode = stk.ResultCode !== undefined ? String(stk.ResultCode) : null;
  const nextStatus = Number(stk.ResultCode) === 0 ? "paid" : "failed";

  db.exec("BEGIN IMMEDIATE");
  try {
    if (!existing) {
      db.exec("ROLLBACK");
      return res.status(404).json({ ok: false, error: "Payment intent not found" });
    }

    const finalStatus = existing.status === "paid" ? "paid" : nextStatus;

    updateIntentStmt.run(
      finalStatus,
      receipt,
      resultCode,
      stk.ResultDesc ?? null,
      stk.CheckoutRequestID
    );

    if (finalStatus === "paid" && existing.email && existing.plan_key) {
      upsertSubStmt.run(existing.email, existing.plan_key);
    }

    db.exec("COMMIT");
    return res.json({ ok: true });
  } catch (err) {
    try { db.exec("ROLLBACK"); } catch (_) {}
    console.error("MPesa callback DB error:", err);
    return res.status(500).json({ ok: false, error: "Database update failed" });
  }
});

// Fallback to index.html for SPA routes
app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

const server = app.listen(PORT, () => {
  console.log(`City Net server running at ${APP_URL}`);
});

function shutdown() {
  server.close(() => {
    try { db.close(); } catch (_) {}
    process.exit(0);
  });
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
