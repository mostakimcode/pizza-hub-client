import { apiRequest } from "./api";

// Next.js route handler creates the Stripe Checkout Session using the Better Auth server session.
export const createCheckoutSession = async () => {
  const response = await fetch("/api/checkout_sessions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
  });

  let result = {};
  try {
    result = await response.json();
  } catch {
    result = {};
  }

  if (!response.ok) {
    throw new Error(result.message || "Could not create Stripe Checkout Session.");
  }

  return result;
};

// Express verifies the session with Stripe. apiRequest adds the Better Auth JWT.
export const checkoutVerify = async (sessionId) => {
  return apiRequest("/payments/checkout-verify", {
    method: "POST",
    body: JSON.stringify({ sessionId }),
  });
};
