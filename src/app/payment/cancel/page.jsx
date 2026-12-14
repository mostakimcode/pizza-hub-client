"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CircleX } from "lucide-react";
import { authClient } from "../../lib/auth-client";
import Spinner from "../../components/Spinner";

export default function PaymentCancelPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  useEffect(() => {
    if (isPending) return;
    if (!user) router.replace("/login");
    else if (user.role !== "vendor") router.replace("/dashboard/customer");
  }, [isPending, user, router]);

  if (isPending || !user || user.role !== "vendor") return <Spinner label="Checking your account…" />;
  return <div className="container-site flex min-h-[65vh] items-center justify-center py-16"><div className="soft-card w-full max-w-xl p-8 text-center"><CircleX className="mx-auto h-14 w-14 text-[#bd412c]" /><h1 className="mt-5 text-2xl font-black">Checkout was cancelled</h1><p className="mt-3 text-sm leading-7 text-muted">No Premium subscription was activated. You can return to your vendor dashboard and try again whenever you’re ready.</p><Link href="/dashboard/vendor/subscription" className="pizza-btn mt-7"><ArrowLeft size={16} /> Return to subscription</Link></div></div>;
}
