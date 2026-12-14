"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, Menu, Moon, Pizza, Sun, UserRound, X, LogOut, LayoutDashboard, Settings } from "lucide-react";
import { authClient } from "../lib/auth-client";
import { dashboardPath } from "../lib/format";

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const role = user?.role || "customer";
  const dashboard = dashboardPath(role);
  const premium = role === "vendor" &&
    user?.subscriptionPlan === "premium" &&
    !user?.subscriptionExpiresAt;

  useEffect(() => {
    if (pathname !== "/dashboard/vendor/items/new") {
      sessionStorage.removeItem("pizzahub-new-menu-item-draft");
    }
  }, [pathname]);

  useEffect(() => {
    document.documentElement.dataset.theme = localStorage.getItem("pizzahub-theme") === "dark" ? "dark" : "light";
  }, []);

  const closeMobile = () => setMobileOpen(false);
  const toggleTheme = () => {
    const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("pizzahub-theme", theme);
  };

  const themeIcons = <><Moon className="theme-light-icon" size={18} /><Sun className="theme-dark-icon" size={18} /></>;

  const logout = async () => {
    setLoggingOut(true);
    try {
      await authClient.signOut();
      setProfileOpen(false);
      router.replace("/");
      router.refresh();
      setLoggingOut(false);
    } catch {
      setLoggingOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#efe4da] bg-[#fffaf4]/95 backdrop-blur-xl">
      <nav className="container-site flex h-[76px] items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5" onClick={closeMobile}>
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#c9442e] text-white shadow-md shadow-[#c9442e]/20"><Pizza size={22} /></span>
          <span className="text-[21px] font-black tracking-tight text-[#2b211d]">Pizza<span className="text-[#c9442e]">Hub</span></span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          <Link href="/" className="text-sm font-semibold text-[#65574f] hover:text-[#c9442e]">Home</Link>
          <Link href="/browse" className="text-sm font-semibold text-[#65574f] hover:text-[#c9442e]">Browse Menu</Link>
          {user && <Link href={dashboard} className="text-sm font-semibold text-[#65574f] hover:text-[#c9442e]">Dashboard</Link>}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <button type="button" onClick={toggleTheme} aria-label="Toggle dark and light mode" title="Toggle dark and light mode" className="theme-toggle grid h-10 w-10 place-items-center rounded-xl border border-[#eaded5] bg-white hover:bg-[#fff6ef]">{themeIcons}</button>
          {isPending ? <div className="h-10 w-28 animate-pulse rounded-xl bg-[#f1e7de]" /> : user ? (
            <div className="relative">
              <button onClick={() => setProfileOpen(!profileOpen)} className="flex items-center gap-2 rounded-full border border-[#eaded5] bg-white py-1.5 pl-1.5 pr-3 hover:border-[#d8a08b]" aria-expanded={profileOpen}>
                <span className="grid h-8 w-8 place-items-center overflow-hidden rounded-full bg-[#f7e5d8] text-sm font-bold text-[#a83b2a]">
                  {user.image ? <img src={user.image} alt="" className="h-full w-full object-cover" /> : user.name?.charAt(0)?.toUpperCase() || "U"}
                </span>
                <span className="max-w-28 truncate text-sm font-semibold">{user.name?.split(" ")[0] || "Account"}</span>
                <ChevronDown size={15} />
              </button>
              {profileOpen && <div className="absolute right-0 top-12 w-60 overflow-hidden rounded-2xl border border-[#eee1d7] bg-white p-2 shadow-xl">
                <div className="border-b border-[#f2e9e2] px-3 py-2.5">
                  <p className="truncate text-sm font-bold">{user.name}</p><p className="truncate text-xs text-muted">{user.email}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <span className="inline-flex rounded-full bg-[#fff0e7] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#b53d29]">{role}</span>
                    {premium && <span className="inline-flex rounded-full bg-[#fff6e6] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#936223]">Premium</span>}
                  </div>
                </div>
                <Link onClick={() => setProfileOpen(false)} href={dashboard} className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm hover:bg-[#fff6ef]"><LayoutDashboard size={16} /> Dashboard</Link>
                <Link onClick={() => setProfileOpen(false)} href="/profile" className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm hover:bg-[#fff6ef]"><Settings size={16} /> Profile settings</Link>
                <button onClick={logout} disabled={loggingOut} className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm text-[#bc3e2c] hover:bg-[#fff3ee]"><LogOut size={16} /> {loggingOut ? "Signing out…" : "Sign out"}</button>
              </div>}
            </div>
          ) : <><Link href="/login" className="px-3 py-2 text-sm font-bold text-[#6b5b52] hover:text-[#c9442e]">Sign in</Link><Link href="/signup" className="pizza-btn text-sm">Create account</Link></>}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <button type="button" onClick={toggleTheme} aria-label="Toggle dark and light mode" title="Toggle dark and light mode" className="theme-toggle grid h-10 w-10 place-items-center rounded-xl border border-[#eaded5] bg-white">{themeIcons}</button>
          <button className="grid h-10 w-10 place-items-center rounded-xl border border-[#eaded5]" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle menu">{mobileOpen ? <X /> : <Menu />}</button>
        </div>
      </nav>
      {mobileOpen && <div className="border-t border-[#efe4da] bg-[#fffaf4] px-5 py-4 md:hidden">
        <div className="flex flex-col gap-1">
          <Link onClick={closeMobile} href="/" className="rounded-lg px-3 py-3 text-sm font-semibold hover:bg-[#fff0e7]">Home</Link>
          <Link onClick={closeMobile} href="/browse" className="rounded-lg px-3 py-3 text-sm font-semibold hover:bg-[#fff0e7]">Browse Menu</Link>
          {user ? <><Link onClick={closeMobile} href={dashboard} className="rounded-lg px-3 py-3 text-sm font-semibold hover:bg-[#fff0e7]">Dashboard</Link><Link onClick={closeMobile} href="/profile" className="rounded-lg px-3 py-3 text-sm font-semibold hover:bg-[#fff0e7]">Profile settings</Link><button onClick={logout} className="rounded-lg px-3 py-3 text-left text-sm font-semibold text-[#bd402c] hover:bg-[#fff0e7]">Sign out</button></> : <div className="mt-2 flex gap-2"><Link onClick={closeMobile} href="/login" className="pizza-btn-outline flex-1 text-center">Sign in</Link><Link onClick={closeMobile} href="/signup" className="pizza-btn flex-1">Sign up</Link></div>}
        </div>
      </div>}
    </header>
  );
}
