"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { ArrowRight, Pizza } from "lucide-react";
import { authClient } from "../lib/auth-client";
import { dashboardPath } from "../lib/format";

export default function SignUpPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSignUp = async (event) => {
    event.preventDefault(); setLoading(true); setError("");
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") || "");
    if (password.length < 6 || !/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
      setError("Use at least 6 characters, including one uppercase and one lowercase letter."); setLoading(false); return;
    }
    try {
      const { data, error: authError } = await authClient.signUp.email({
        name: form.get("name"), email: form.get("email"), password, role: form.get("role"),
      });
      if (authError) throw new Error(authError.message);
      toast.success("Your account is ready.");
      router.replace(dashboardPath(data?.user?.role)); router.refresh();
    } catch (err) { setError(err.message || "Could not create your account."); }
    finally { setLoading(false); }
  };

  const googleSignUp = async () => {
    setGoogleLoading(true); setError("");
    try { await authClient.signIn.social({ provider: "google", callbackURL: "/dashboard/customer", errorCallbackURL: "/signup" }); }
    catch (err) { setError(err.message || "Google sign-up is unavailable."); setGoogleLoading(false); }
  };

  return <div className="container-site flex min-h-[75vh] items-center justify-center py-14"><div className="grid w-full max-w-5xl overflow-hidden rounded-[28px] border border-[#eee2d8] bg-white shadow-xl shadow-[#71442a]/10 md:grid-cols-[.9fr_1.1fr]"><div className="relative hidden min-h-[650px] flex-col justify-between overflow-hidden bg-[#30231d] p-10 text-white md:flex"><img src="https://images.unsplash.com/photo-1513104890138-7c749659a591?w=1100" alt="Fresh pizza" className="absolute inset-0 h-full w-full object-cover opacity-25" /><div className="relative"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#c9442e]"><Pizza size={24} /></span><p className="mt-10 text-xs font-extrabold uppercase tracking-[.2em] text-[#efaa7f]">A seat at the table</p><h1 className="mt-4 font-serif text-5xl font-semibold leading-tight">Good food tastes better when it’s local.</h1><p className="mt-5 max-w-sm text-sm leading-7 text-[#d8c8bd]">Create an account to discover menus, manage a kitchen, and keep every order organised.</p></div><p className="relative text-xs text-[#c8b7aa]">PizzaHub · Local food, made easy.</p></div><div className="p-7 sm:p-10 lg:p-14"><Link href="/" className="text-sm font-bold text-[#bd412c]">← Back to home</Link><p className="section-kicker mt-8">Get started</p><h2 className="mt-2 text-3xl font-black">Create your account</h2><p className="mt-2 text-sm text-muted">Choose how you want to use PizzaHub.</p><form onSubmit={handleSignUp} className="mt-7 space-y-4"><label className="block"><span className="mb-1.5 block text-xs font-bold">Full name</span><input name="name" className="pizza-input" placeholder="Your full name" autoComplete="name" required /></label><label className="block"><span className="mb-1.5 block text-xs font-bold">Account role</span><select name="role" className="pizza-input" defaultValue="customer" required><option value="customer">Customer</option><option value="vendor">Vendor / Restaurant owner</option></select></label><label className="block"><span className="mb-1.5 block text-xs font-bold">Email address</span><input name="email" type="email" className="pizza-input" placeholder="you@example.com" autoComplete="email" required /></label><label className="block"><span className="mb-1.5 block text-xs font-bold">Password</span><div className="flex gap-2"><input name="password" type={showPassword ? "text" : "password"} className="pizza-input" placeholder="At least 6 characters" autoComplete="new-password" required /><button type="button" onClick={() => setShowPassword(!showPassword)} className="pizza-btn-outline text-xs">{showPassword ? "Hide" : "Show"}</button></div><span className="mt-1.5 block text-[11px] text-muted">At least 6 characters, one uppercase and one lowercase letter.</span></label>{error && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}<button disabled={loading} className="pizza-btn w-full" type="submit">{loading ? "Creating account…" : "Create account"} <ArrowRight size={17} /></button></form><div className="my-5 flex items-center gap-3"><span className="h-px flex-1 bg-[#eee2d8]" /><span className="text-[10px] font-bold uppercase tracking-wider text-muted">customer only</span><span className="h-px flex-1 bg-[#eee2d8]" /></div><button disabled={googleLoading} onClick={googleSignUp} className="pizza-btn-outline flex w-full items-center justify-center gap-3"><span className="font-black text-[#4285f4]">G</span>{googleLoading ? "Connecting to Google…" : "Sign up with Google"}</button><p className="mt-6 text-center text-sm text-muted">Already registered? <Link href="/login" className="font-extrabold text-[#bd412c]">Sign in</Link></p></div></div></div>;
}
