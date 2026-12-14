"use client";
import { useState } from "react";
import toast from "react-hot-toast";
import { Check, Crown, ShieldCheck } from "lucide-react";
import { authClient } from "../../../lib/auth-client";
import { createCheckoutSession } from "../../../lib/payment";

export default function SubscriptionPage() {
  const { data: session } = authClient.useSession();
  const user = session?.user;
  const [loading, setLoading] = useState(false);
  const premium = user?.subscriptionPlan === "premium" &&
    (!user?.subscriptionExpiresAt || new Date(user.subscriptionExpiresAt).getTime() > Date.now());

  const upgrade = async () => {
    setLoading(true);
    try {
      const result = await createCheckoutSession();
      if (!result.url) throw new Error("Stripe did not return a checkout URL.");
      window.location.assign(result.url);
    } catch (error) {
      toast.error(error.message || "Could not start Stripe Checkout.");
      setLoading(false);
    }
  };

  return (
    <div className="space-y-7">
      <div>
        <p className="section-kicker">Vendor plan</p>
        <h1 className="mt-2 text-3xl font-black">Subscription</h1>
        <p className="mt-2 text-sm text-muted">Choose the plan that suits your kitchen. Premium is a one-time payment for lifetime access.</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="soft-card p-7">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold">Free</h2>
            <span className="rounded-full bg-[#f4eee8] px-3 py-1 text-xs font-bold text-[#76665c]">Starter</span>
          </div>
          <p className="mt-3 text-3xl font-black">$0 <span className="text-sm font-semibold text-muted">/ forever</span></p>
          <div className="mt-6 space-y-3 text-sm">
            {["Up to 3 active menu items", "Vendor dashboard", "Order management"].map((x) => (
              <p key={x} className="flex items-center gap-2"><Check size={16} className="text-emerald-600" /> {x}</p>
            ))}
          </div>
          <p className="mt-7 text-xs font-bold uppercase tracking-wide text-muted">{premium ? "Previously selected plan" : "Current plan"}</p>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-[#d5a276] bg-[#30231d] p-7 text-white shadow-xl">
          <div className="absolute -right-8 -top-8 h-36 w-36 rounded-full bg-[#c9442e]/25 blur-2xl" />
          <div className="relative flex items-center justify-between">
            <h2 className="text-xl font-extrabold">Premium</h2>
            <Crown size={22} className="text-[#efaa7f]" />
          </div>
          <p className="relative mt-3 text-3xl font-black">$100.00 <span className="text-sm font-semibold text-[#d6c5b9]">/ lifetime</span></p>
          <p className="relative mt-1 text-xs text-[#d6c5b9]">One-time payment. No monthly or yearly charges.</p>
          <div className="relative mt-6 space-y-3 text-sm text-[#f3e8df]">
            {["Unlimited active menu items", "Premium vendor badge", "Featured placement on the homepage", "All Free plan features"].map((x) => (
              <p key={x} className="flex items-center gap-2"><Check size={16} className="text-[#efaa7f]" /> {x}</p>
            ))}
          </div>
          <button onClick={upgrade} disabled={loading || premium} className="relative mt-8 w-full rounded-xl bg-[#c9442e] px-5 py-3.5 text-sm font-extrabold text-white hover:bg-[#ad3525] disabled:opacity-60">
            {premium ? "Lifetime Premium is active" : loading ? "Opening secure checkout…" : "Get Lifetime Premium"}
          </button>
          {premium && <p className="relative mt-3 text-xs text-[#d6c5b9]">Your Lifetime Premium access is active.</p>}
        </div>
      </div>

      <div className="flex items-start gap-3 rounded-xl bg-[#fff1e7] p-4 text-xs leading-6 text-[#715b4d]">
        <ShieldCheck size={18} className="mt-0.5 shrink-0 text-[#b84a32]" />
        <p>After payment, the success page sends the Checkout Session ID to Express. Express retrieves the session directly from Stripe, verifies the paid one-time payment, saves the transaction, and then activates Lifetime Premium.</p>
      </div>
    </div>
  );
}
