"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { CheckCircle2, Clock3 } from "lucide-react";
import { checkoutVerify } from "../../lib/payment";
import { authClient } from "../../lib/auth-client";
import { useRouter } from "next/navigation";
import Spinner from "../../components/Spinner";

function PaymentSuccessContent() {
  const router = useRouter();
  const { data: session, isPending, refetch } = authClient.useSession();
  const user = session?.user;
  const params = useSearchParams();
  const sessionId = params.get("session_id");
  const [loading, setLoading] = useState(true);
  const [verified, setVerified] = useState(false);
  const [message, setMessage] = useState("Checking the payment with Stripe…");
  const verificationStarted = useRef(false);
  useEffect(() => {
    if (isPending) return;
    if (!user) { router.replace("/login"); return; }
    if (user.role !== "vendor") { router.replace("/dashboard/customer"); return; }
    if (!sessionId) { setMessage("No checkout session was provided."); setLoading(false); return; }
    if (verificationStarted.current) return;
    verificationStarted.current = true;
    checkoutVerify(sessionId)
      .then((result) => {
        setVerified(Boolean(result.verified));
        setMessage(result.message || (result.verified ? "Your subscription is active." : "Payment is being checked."));
        if (result.verified) {
          toast.success("Premium payment verified.");
          refetch({ query: { disableCookieCache: true } }).catch((error) => {
            toast.error(error.message || "Could not refresh your account status.");
          });
        }
      })
      .catch((error) => setMessage(error.message || "Could not verify this session."))
      .finally(() => setLoading(false));
  }, [sessionId, isPending, user, refetch, router]);
  if (isPending || !user || user.role !== "vendor") return <Spinner label="Checking your subscription…" />;
  return <div className="container-site flex min-h-[65vh] items-center justify-center py-16">{loading ? <div className="text-center"><Spinner label={message} /></div> : <div className="soft-card w-full max-w-xl p-8 text-center">{verified ? <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" /> : <Clock3 className="mx-auto h-14 w-14 text-amber-600" />}<h1 className="mt-5 text-2xl font-black">{verified ? "Premium is ready" : "Payment verification needed"}</h1><p className="mt-3 text-sm leading-7 text-muted">{message}</p>{!verified && <p className="mt-3 text-xs text-muted">The server could not confirm this session yet. Check the message above, then try again from your subscription page.</p>}<Link href="/dashboard/vendor/subscription" className="pizza-btn mt-7">Back to subscription</Link></div>}</div>;
}

export default function PaymentSuccessPage() { return <Suspense fallback={<Spinner />}><PaymentSuccessContent /></Suspense>; }
