import express from "express";
import Stripe from "stripe";
import { DatabaseSync } from "node:sqlite";

const app = express();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const db = new DatabaseSync("citynet.db");
db.exec("BEGIN IMMEDIATE");
try {
  if (!existing) {
    db.exec("ROLLBACK");
    return res.status(404).json({ ok: false, error: "Payment intent not found" });
  }

  const finalStatus = existing.status === "paid" ? "paid" : nextStatus;

  updateIntentStmt.run(
    finalStatus,
    receipt ?? null,
    stk.ResultCode ?? null,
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
