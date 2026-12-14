import { NextResponse } from "next/server";
import { getUserSession } from "../../lib/getUserSession";
import { stripe } from "../../lib/stripe";

export const runtime = "nodejs";

export async function POST() {
  try {
    // Read the real Better Auth session on the server; never accept a userId from the browser.
    const userSession = await getUserSession();
    const user = userSession?.user;

    if (!user) {
      return NextResponse.json({ message: "Please sign in first." }, { status: 401 });
    }
    if (user.role !== "vendor") {
      return NextResponse.json({ message: "Only vendors can purchase Premium." }, { status: 403 });
    }
    if (user.isBlocked) {
      return NextResponse.json({ message: "Blocked accounts cannot purchase Premium." }, { status: 403 });
    }
    if (!stripe) {
      return NextResponse.json({ message: "Stripe is not configured. Check STRIPE_SECRET_KEY in the client environment." }, { status: 503 });
    }

    const productId = process.env.STRIPE_PRODUCT_ID;
    const unitAmount = Number(process.env.STRIPE_PREMIUM_AMOUNT);
    const currency = (process.env.STRIPE_PREMIUM_CURRENCY || "usd").toLowerCase();

    if (!productId || !productId.startsWith("prod_")) {
      return NextResponse.json({ message: "Set STRIPE_PRODUCT_ID to your Stripe Product ID (prod_...)." }, { status: 503 });
    }
    if (!Number.isSafeInteger(unitAmount) || unitAmount <= 0) {
      return NextResponse.json({ message: "STRIPE_PREMIUM_AMOUNT must be a positive integer in the smallest currency unit (USD cents)." }, { status: 503 });
    }
    if (!/^[a-z]{3}$/.test(currency)) {
      return NextResponse.json({ message: "STRIPE_PREMIUM_CURRENCY must be a three-letter currency code." }, { status: 503 });
    }

    const alreadyPremium = user.subscriptionPlan === "premium" &&
      (!user.subscriptionExpiresAt || new Date(user.subscriptionExpiresAt).getTime() > Date.now());
    if (alreadyPremium) {
      return NextResponse.json({ message: "Your Lifetime Premium access is already active." }, { status: 409 });
    }

    const appUrl = (
      process.env.NEXT_PUBLIC_APP_URL ||
      process.env.BETTER_AUTH_URL ||
      "http://localhost:3000"
    ).replace(/\/$/, "");

    // One-time payment: no recurring Price and no subscription_data.
    const checkoutSession = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [
        {
          price_data: {
            currency,
            product: productId,
            unit_amount: unitAmount,
          },
          quantity: 1,
        },
      ],
      customer_email: user.email,
      client_reference_id: String(user.id),
      metadata: {
        userId: String(user.id),
        plan: "premium",
        access: "lifetime",
      },
      payment_intent_data: {
        metadata: {
          userId: String(user.id),
          plan: "premium",
          access: "lifetime",
        },
      },
      success_url: `${appUrl}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/payment/cancel`,
      integration_identifier: "ph0011",
    });

    if (!checkoutSession.url) {
      return NextResponse.json({ message: "Stripe did not return a Checkout URL." }, { status: 502 });
    }

    return NextResponse.json({
      success: true,
      url: checkoutSession.url,
      sessionId: checkoutSession.id,
    });
  } catch (error) {
    console.error("Create Stripe Checkout Session error:", error);
    return NextResponse.json(
      { message: error?.message || "Could not start Stripe Checkout." },
      { status: 500 },
    );
  }
}
