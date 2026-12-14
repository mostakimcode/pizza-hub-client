"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "../lib/auth-client";
import { dashboardPath } from "../lib/format";
import Spinner from "./Spinner";
import toast from "react-hot-toast";
import { apiRequest } from "../lib/api";
import { LayoutDashboard, Package, PlusCircle, ClipboardList, CreditCard, Users, Settings, Menu, X, ChevronLeft } from "lucide-react";

const navByRole = {
  vendor: [
    ["Overview", "/dashboard/vendor", LayoutDashboard],
    ["My menu items", "/dashboard/vendor/items", Package],
    ["Add menu item", "/dashboard/vendor/items/new", PlusCircle],
    ["Customer orders", "/dashboard/vendor/orders", ClipboardList],
    ["Subscription", "/dashboard/vendor/subscription", CreditCard],
  ],
  customer: [
    ["Overview", "/dashboard/customer", LayoutDashboard],
    ["My orders", "/dashboard/customer/orders", ClipboardList],
    ["Favourites", "/dashboard/customer/favorites", Package],
  ],
  admin: [
    ["Overview", "/dashboard/admin", LayoutDashboard],
    ["Manage users", "/dashboard/admin/users", Users],
    ["Manage menu items", "/dashboard/admin/menu-items", Package],
    ["Transactions", "/dashboard/admin/transactions", CreditCard],
  ],
};

export default function DashboardLayout({ children, allowedRole }) {
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [checkingAccess, setCheckingAccess] = useState(true);
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const role = user?.role;
  const links = navByRole[role] || [];

  useEffect(() => {
    if (isPending) return;
    if (!user) {
      setCheckingAccess(false);
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    if (role !== allowedRole) {
      setCheckingAccess(false);
      router.replace(dashboardPath(role));
      return;
    }

    let mounted = true;
    setCheckingAccess(true);
    apiRequest("/profile")
      .then(() => { if (mounted) setCheckingAccess(false); })
      .catch(async (error) => {
        if (!mounted) return;
        if (error.status === 401 || error.status === 403) {
          await authClient.signOut();
          toast.error(error.message || "This account cannot access the dashboard.");
          router.replace("/login?blocked=1");
          return;
        }
        // A temporary network error should not trap a valid user on a blank page.
        toast.error(error.message);
        setCheckingAccess(false);
      });
    return () => { mounted = false; };
  }, [isPending, user, role, allowedRole, pathname, router]);

  if (isPending || checkingAccess || !user || role !== allowedRole) return <Spinner label="Checking your account…" />;

  const sidebar = <div className="flex h-full flex-col"><div className="border-b border-white/10 px-5 py-5"><p className="text-xs font-bold uppercase tracking-[.18em] text-[#d99572]">{role} area</p><p className="mt-2 truncate text-lg font-extrabold text-white">{user.name}</p><p className="mt-1 truncate text-xs text-[#c0ada0]">{user.email}</p></div><nav className="flex-1 space-y-1 p-3">{links.map(([label, href, Icon]) => <Link key={href} href={href} onClick={() => setMobileOpen(false)} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${pathname === href ? "bg-[#c9442e] text-white shadow-lg shadow-black/10" : "text-[#d8c8bd] hover:bg-white/10 hover:text-white"}`}><Icon size={18} /> {label}</Link>)}<Link href="/profile" className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-[#d8c8bd] hover:bg-white/10 hover:text-white"><Settings size={18} /> Profile settings</Link></nav><div className="border-t border-white/10 p-4"><Link href="/" className="flex items-center gap-2 text-xs font-semibold text-[#c0ada0] hover:text-white"><ChevronLeft size={15} /> Back to website</Link></div></div>;

  return <div className="min-h-[75vh] bg-[#fbf5ef]"><div className="container-site grid min-h-[75vh] gap-6 py-7 lg:grid-cols-[255px_1fr]"><aside className="hidden overflow-hidden rounded-2xl bg-[#30231d] shadow-lg lg:block">{sidebar}</aside><div className="min-w-0"><div className="mb-4 flex items-center justify-between lg:hidden"><p className="font-extrabold capitalize">{role} dashboard</p><button onClick={() => setMobileOpen(!mobileOpen)} className="grid h-10 w-10 place-items-center rounded-xl border border-[#eaded5] bg-white">{mobileOpen ? <X /> : <Menu />}</button></div>{mobileOpen && <div className="mb-5 overflow-hidden rounded-2xl bg-[#30231d] lg:hidden">{sidebar}</div>}<div className="min-h-[520px]">{children}</div></div></div></div>;
}
