import express from "express";
import Stripe from "stripe";
import { DatabaseSync } from "node:sqlite";

const app = express();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const db = new DatabaseSync("citynet.db");
