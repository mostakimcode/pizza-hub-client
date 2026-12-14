"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { ArrowRight, Pizza } from "lucide-react";
import Spinner from "../components/Spinner";
import { authClient } from "../lib/auth-client";
import { dashboardPath } from "../lib/format";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (event) => {
    event.preventDefault(); setLoading(true); setError("");
    const form = new FormData(event.currentTarget);
    try {
      const { data, error: authError } = await authClient.signIn.email({ email: form.get("email"), password: form.get("password") });
      if (authError) throw new Error(authError.message);
      toast.success("Welcome back!");
      const destination = searchParams.get("next");
      router.replace(destination?.startsWith("/") ? destination : dashboardPath(data?.user?.role));
      router.refresh();
    } catch (err) { setError(err.message || "Could not sign in."); }
    finally { setLoading(false); }
  };

  const googleLogin = async () => {
    setGoogleLoading(true); setError("");
    try { await authClient.signIn.social({ provider: "google", callbackURL: "/dashboard/customer", errorCallbackURL: "/login" }); }
    catch (err) { setError(err.message || "Google sign-in is unavailable."); setGoogleLoading(false); }
  };

  return <div className="container-site flex min-h-[75vh] items-center justify-center py-14"><div className="grid w-full max-w-5xl overflow-hidden rounded-[28px] border border-[#eee2d8] bg-white shadow-xl shadow-[#71442a]/10 md:grid-cols-[.9fr_1.1fr]"><div className="relative hidden min-h-[590px] flex-col justify-between overflow-hidden bg-[#30231d] p-10 text-white md:flex"><img src="https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?w=1100" alt="Pizza" className="absolute inset-0 h-full w-full object-cover opacity-25" /><div className="relative"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#c9442e]"><Pizza size={24} /></span><p className="mt-10 text-xs font-extrabold uppercase tracking-[.2em] text-[#efaa7f]">Good to have you back</p><h1 className="mt-4 font-serif text-5xl font-semibold leading-tight">Your next favourite is just a few clicks away.</h1><p className="mt-5 max-w-sm text-sm leading-7 text-[#d8c8bd]">Sign in to follow your orders, save your time, and find neighbourhood pizza kitchens.</p></div><p className="relative text-xs text-[#c8b7aa]">PizzaHub · Local food, made easy.</p></div><div className="p-7 sm:p-10 lg:p-14"><Link href="/" className="text-sm font-bold text-[#bd412c]">← Back to home</Link><p className="section-kicker mt-9">Welcome back</p><h2 className="mt-2 text-3xl font-black">Sign in to PizzaHub</h2><p className="mt-2 text-sm text-muted">Use your email and password to continue.</p><form onSubmit={handleLogin} className="mt-8 space-y-4"><label className="block"><span className="mb-1.5 block text-xs font-bold">Email address</span><input name="email" type="email" autoComplete="email" className="pizza-input" placeholder="you@example.com" required /></label><label className="block"><span className="mb-1.5 block text-xs font-bold">Password</span><input name="password" type="password" autoComplete="current-password" className="pizza-input" placeholder="Your password" required /></label>{error && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}<button disabled={loading} className="pizza-btn w-full" type="submit">{loading ? "Signing in…" : "Sign in"} <ArrowRight size={17} /></button></form><div className="my-6 flex items-center gap-3"><span className="h-px flex-1 bg-[#eee2d8]" /><span className="text-[10px] font-bold uppercase tracking-wider text-muted">or</span><span className="h-px flex-1 bg-[#eee2d8]" /></div><button disabled={googleLoading} onClick={googleLogin} className="pizza-btn-outline flex w-full items-center justify-center gap-3"><span className="font-black text-[#4285f4]">G</span>{googleLoading ? "Connecting to Google…" : "Continue with Google · Customer"}</button><p className="mt-7 text-center text-sm text-muted">New to PizzaHub? <Link href="/signup" className="font-extrabold text-[#bd412c]">Create an account</Link></p></div></div></div>;
}

export default function LoginPage() { return <Suspense fallback={<Spinner />}><LoginContent /></Suspense>; }
