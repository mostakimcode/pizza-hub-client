import Stripe from "stripe";

// Server-only Stripe client. This module is imported only by the Next.js route handler.
// Never expose STRIPE_SECRET_KEY through a NEXT_PUBLIC_ variable.
export const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: "2026-11-18.endive" })
  : null;
