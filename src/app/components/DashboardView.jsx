"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { Search, Package, Users, ClipboardList, TrendingUp, ArrowUpRight, Check, X, Trash2, Ban, RotateCcw } from "lucide-react";
import { apiRequest } from "../lib/api";
import { money, shortDate } from "../lib/format";
import Spinner from "./Spinner";
import MenuCard from "./MenuCard";

const statusClass = (status) => ({
  pending: "bg-amber-50 text-amber-700", accepted: "bg-emerald-50 text-emerald-700", rejected: "bg-rose-50 text-rose-700", cancelled: "bg-slate-100 text-slate-600", approved: "bg-emerald-50 text-emerald-700", inactive: "bg-slate-100 text-slate-600",
}[String(status || "").toLowerCase()] || "bg-[#fff0e7] text-[#a8422e]");

function Status({ value }) { return <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold capitalize ${statusClass(value)}`}>{value || "—"}</span>; }
function Stat({ label, value, note, icon: Icon }) { return <div className="soft-card p-5"><div className="flex items-start justify-between"><div><p className="text-sm font-medium text-muted">{label}</p><p className="mt-2 text-3xl font-black tracking-tight">{value ?? "—"}</p>{note && <p className="mt-1 text-xs text-muted">{note}</p>}</div><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#fff0e7] text-[#bd412c]"><Icon size={19} /></span></div></div>; }

export default function DashboardView({ type }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      let path = "/dashboard/overview";
      if (type === "vendor-items") path = "/vendor/menu-items";
      if (type === "vendor-orders") path = "/vendor/orders";
      if (type === "customer-orders") path = "/orders/my";
      if (type === "customer-favorites") path = "/favorites";
      if (type === "admin-users") path = `/admin/users?q=${encodeURIComponent(search)}&role=${roleFilter}`;
      if (type === "admin-items") path = `/admin/menu-items?q=${encodeURIComponent(search)}&status=${statusFilter}`;
      if (type === "admin-transactions") path = "/admin/transactions";
      const result = await apiRequest(path);
      setData(result);
    } catch (error) {
      toast.error(error.message);
      setData(type.endsWith("items") || type.endsWith("orders") || type === "customer-favorites" || type === "admin-users" || type === "admin-transactions" ? [] : null);
    } finally {
      setLoading(false);
    }
  }, [type, search, roleFilter, statusFilter]);

  useEffect(() => { load(); }, [load]);

  const update = async (id, path, body, method = "PATCH") => {
    setBusyId(id);
    try {
      await apiRequest(path, { method, body: body ? JSON.stringify(body) : undefined });
      toast.success("Changes saved.");
      await load();
    } catch (error) { toast.error(error.message); }
    finally { setBusyId(""); }
  };

  if (loading) return <Spinner label="Loading your dashboard…" />;

  if (type === "vendor-overview") {
    const stats = data?.stats || {};
    return <div className="space-y-7"><div><p className="section-kicker">Vendor workspace</p><h1 className="mt-2 text-3xl font-black">Your kitchen at a glance</h1><p className="mt-2 text-sm text-muted">Keep your menu fresh and stay on top of incoming orders.</p></div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><Stat label="Menu items" value={stats.totalMenuItems} icon={Package} /><Stat label="Active listings" value={stats.activeMenuItems} icon={TrendingUp} /><Stat label="Pending orders" value={stats.pendingOrders} icon={ClipboardList} /><Stat label="Accepted orders" value={stats.acceptedOrders} icon={Check} /></div>
      <div className="grid gap-5 lg:grid-cols-[1.2fr_.8fr]"><div className="soft-card p-6"><h2 className="text-lg font-bold">Order activity</h2><p className="mt-1 text-sm text-muted">A quick view of your current order queue.</p><div className="mt-6 space-y-4">{["pending", "accepted", "rejected", "cancelled"].map((key) => { const count = stats.orderBreakdown?.[key] || 0; const total = Math.max(1, stats.totalOrders || 0); return <div key={key}><div className="mb-1.5 flex justify-between text-sm"><span className="capitalize font-medium">{key}</span><span className="font-bold">{count}</span></div><div className="h-2 overflow-hidden rounded-full bg-[#f5ece5]"><div className="h-full rounded-full bg-[#c9442e]" style={{ width: `${Math.min(100, count / total * 100)}%` }} /></div></div>; })}</div></div><div className="soft-card flex flex-col justify-between p-6"><div><p className="section-kicker">Current plan</p><h2 className="mt-2 text-2xl font-black capitalize">{stats.subscriptionPlan || "free"}</h2><p className="mt-2 text-sm leading-6 text-muted">{stats.subscriptionPlan === "premium" ? "Your kitchen can publish without the free-plan item limit." : "Your free plan includes up to 3 active menu items."}</p></div><Link href="/dashboard/vendor/subscription" className="pizza-btn mt-7 w-full">Manage subscription <ArrowUpRight size={16} /></Link></div></div>
    </div>;
  }

  if (type === "customer-overview") {
    const s = data?.stats || {};
    const customerStages = [{ label: "Pending", value: s.pendingOrders || 0 }, { label: "Accepted", value: s.acceptedOrders || 0 }, { label: "Rejected", value: s.rejectedOrders || 0 }, { label: "Cancelled", value: s.cancelledOrders || 0 }];
    const maxOrders = Math.max(1, ...customerStages.map((stage) => stage.value));
    return <div className="space-y-7"><div><p className="section-kicker">Customer space</p><h1 className="mt-2 text-3xl font-black">Your orders, all in one place</h1><p className="mt-2 text-sm text-muted">Check progress and find something tasty for next time.</p></div><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><Stat label="Total orders" value={s.totalOrders} icon={ClipboardList} /><Stat label="Pending" value={s.pendingOrders} icon={Package} /><Stat label="Accepted" value={s.acceptedOrders} icon={Check} /><Stat label="Rejected" value={s.rejectedOrders} icon={X} /></div><div className="grid gap-5 lg:grid-cols-[1fr_1fr]"><div className="soft-card p-6"><h2 className="text-lg font-bold">Your order activity</h2><p className="mt-1 text-xs text-muted">A breakdown of the requests you have placed.</p><div className="mt-6 space-y-4">{customerStages.map((stage) => <div key={stage.label}><div className="mb-1.5 flex justify-between text-sm"><span className="font-medium">{stage.label}</span><span className="font-extrabold">{stage.value}</span></div><div className="h-2.5 overflow-hidden rounded-full bg-[#f5ece5]"><div className="h-full rounded-full bg-[#c9442e]" style={{ width: `${stage.value / maxOrders * 100}%` }} /></div></div>)}</div></div><div className="soft-card flex flex-col items-start justify-between p-7"><div><h2 className="text-xl font-extrabold">Fancy a pizza today?</h2><p className="mt-1 text-sm text-muted">Browse approved dishes from local kitchens.</p></div><Link href="/browse" className="pizza-btn mt-5">Explore the menu <ArrowUpRight size={17} /></Link></div></div></div>;
  }

  if (type === "admin-overview") {
    const s = data?.stats || {};
    const cards = [{ label: "Registered users", value: s.totalUsers, icon: Users }, { label: "Vendors", value: s.totalVendors, icon: Package }, { label: "Customers", value: s.totalCustomers, icon: Users }, { label: "Menu items", value: s.totalMenuItems, icon: ClipboardList }, { label: "Pending reviews", value: s.pendingMenuItems, icon: TrendingUp }, { label: "Transactions", value: s.totalTransactions, icon: ClipboardList }];
    const maxCount = Math.max(1, s.totalUsers || 0, s.totalMenuItems || 0, s.totalTransactions || 0);
    const chartRows = [{ label: "Customers", value: s.totalCustomers || 0 }, { label: "Vendors", value: s.totalVendors || 0 }, { label: "Menu items", value: s.totalMenuItems || 0 }, { label: "Pending review", value: s.pendingMenuItems || 0 }, { label: "Transactions", value: s.totalTransactions || 0 }];
    return <div className="space-y-7"><div><p className="section-kicker">Platform administration</p><h1 className="mt-2 text-3xl font-black">PizzaHub overview</h1><p className="mt-2 text-sm text-muted">A simple snapshot of activity across the platform.</p></div><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{cards.map((card) => <Stat key={card.label} {...card} />)}</div><div className="grid gap-5 lg:grid-cols-[1.25fr_.75fr]"><div className="soft-card p-6"><h2 className="text-lg font-bold">Platform activity</h2><p className="mt-1 text-xs text-muted">Current counts across users, listings and subscriptions.</p><div className="mt-6 space-y-4">{chartRows.map((row) => <div key={row.label}><div className="mb-1.5 flex justify-between text-sm"><span className="font-medium">{row.label}</span><span className="font-extrabold">{row.value}</span></div><div className="h-2.5 overflow-hidden rounded-full bg-[#f5ece5]"><div className="h-full rounded-full bg-[#c9442e]" style={{ width: `${Math.min(100, row.value / maxCount * 100)}%` }} /></div></div>)}</div></div><div className="soft-card p-6"><h2 className="text-lg font-bold">Admin shortcuts</h2><div className="mt-4 flex flex-col gap-3"><Link className="pizza-btn-outline justify-center" href="/dashboard/admin/users">Manage users</Link><Link className="pizza-btn-outline justify-center" href="/dashboard/admin/menu-items">Review menu items</Link><Link className="pizza-btn-outline justify-center" href="/dashboard/admin/transactions">View transactions</Link></div></div></div></div>;
  }

  if (type === "vendor-items") return <div className="space-y-6"><div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"><div><p className="section-kicker">Your listings</p><h1 className="mt-2 text-3xl font-black">My menu items</h1><p className="mt-2 text-sm text-muted">Only your own submissions appear here.</p></div><Link href="/dashboard/vendor/items/new" className="pizza-btn">Add menu item +</Link></div>
    {!data?.length ? <Empty text="You haven't added any menu items yet." /> : <div className="overflow-hidden rounded-2xl border border-[#eee2d8] bg-white"><div className="overflow-x-auto"><table className="w-full min-w-[690px] text-left text-sm"><thead className="bg-[#fff6ef] text-xs uppercase tracking-wide text-[#8a766a]"><tr><th className="px-5 py-4">Item</th><th className="px-5 py-4">Price</th><th className="px-5 py-4">Review</th><th className="px-5 py-4">Availability</th><th className="px-5 py-4">Actions</th></tr></thead><tbody className="divide-y divide-[#f1e8e1]">{data.map((item) => <tr key={item._id}><td className="px-5 py-4"><div className="flex items-center gap-3"><img src={item.images?.[0]} alt="" className="h-12 w-14 rounded-lg object-cover" /><div><p className="font-bold">{item.itemName}</p><p className="text-xs text-muted">{item.category} · {item.location}</p></div></div></td><td className="px-5 py-4 font-bold">{money(item.price)}</td><td className="px-5 py-4"><Status value={item.status} /></td><td className="px-5 py-4"><button disabled={busyId === item._id || item.status === "rejected"} onClick={() => update(item._id, `/vendor/menu-items/${item._id}`, { isAvailable: !item.isAvailable })} className={`rounded-full px-3 py-1.5 text-xs font-bold ${item.isAvailable ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{item.isAvailable ? "Available" : "Hidden"}</button></td><td className="px-5 py-4"><div className="flex items-center gap-3"><Link href={`/dashboard/vendor/items/${item._id}/edit`} className="text-xs font-bold text-[#bd412c] hover:underline">Edit</Link><button disabled={busyId === item._id} onClick={() => { if (window.confirm("Delete this menu item?")) update(item._id, `/vendor/menu-items/${item._id}`, null, "DELETE"); }} className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 hover:text-rose-800"><Trash2 size={14} /> Delete</button></div></td></tr>)}</tbody></table></div></div>}</div>;

  if (type === "customer-favorites") return <div className="space-y-6"><div><p className="section-kicker">Your saved menu</p><h1 className="mt-2 text-3xl font-black">Favourite pizzas</h1><p className="mt-2 text-sm text-muted">The dishes you saved for another day.</p></div>{!data?.length ? <Empty text="You haven't saved any favourites yet." /> : <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{data.map((item) => <MenuCard key={item._id} item={item} isFavoritePage onFavoriteRemoved={(itemId) => setData((current) => current.filter((favorite) => String(favorite._id) !== String(itemId)))} />)}</div>}</div>;

  if (type === "vendor-orders" || type === "customer-orders") return <div className="space-y-6"><div><p className="section-kicker">Order management</p><h1 className="mt-2 text-3xl font-black">{type === "vendor-orders" ? "Customer orders" : "My orders"}</h1><p className="mt-2 text-sm text-muted">{type === "vendor-orders" ? "Review new requests and update only pending orders." : "Track every request and cancel only while it is pending."}</p></div>
    {!data?.length ? <Empty text="No orders to show yet." /> : <div className="grid gap-4">{data.map((order) => <div key={order._id} className="soft-card p-5 sm:p-6"><div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"><div className="flex gap-4"><img src={order.item?.images?.[0] || "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=300"} alt="" className="h-20 w-20 rounded-xl object-cover" /><div><h2 className="font-extrabold">{order.item?.itemName || "Menu item"}</h2><p className="mt-1 text-sm text-muted">{type === "vendor-orders" ? `Customer: ${order.customer?.name || order.customer?.email || "Customer"}` : `Kitchen: ${order.vendor?.businessName || order.vendor?.name || "Vendor"}`}</p><p className="mt-1 text-sm text-muted">Delivery: {shortDate(order.deliveryDate)} · {order.deliveryAddress}</p><p className="mt-1 text-xs text-muted">Requested {shortDate(order.createdAt)}</p>{order.message && <p className="mt-3 rounded-lg bg-[#fff7f1] p-3 text-sm text-[#6b5c52]">“{order.message}”</p>}</div></div><div className="flex flex-row items-center justify-between gap-3 sm:flex-col sm:items-end"><Status value={order.status} /><span className="font-extrabold">{money(order.item?.price)}</span></div></div>
      {type === "customer-orders" && <OrderTimeline status={order.status} />}
      {type === "vendor-orders" && order.status === "pending" && <div className="mt-5 flex gap-2 border-t border-[#f0e7df] pt-4"><button disabled={busyId === order._id} onClick={() => update(order._id, `/vendor/orders/${order._id}/status`, { status: "accepted" })} className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"><Check size={14} /> Accept</button><button disabled={busyId === order._id} onClick={() => update(order._id, `/vendor/orders/${order._id}/status`, { status: "rejected" })} className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"><X size={14} /> Reject</button></div>}
      {type === "customer-orders" && order.status === "pending" && <div className="mt-4 border-t border-[#f0e7df] pt-4"><button disabled={busyId === order._id} onClick={() => update(order._id, `/orders/${order._id}/cancel`, {})} className="text-xs font-bold text-rose-600 hover:text-rose-800">Cancel pending order</button></div>}
    </div>)}</div>}</div>;

  if (type === "admin-users") return <div className="space-y-6"><div><p className="section-kicker">Platform accounts</p><h1 className="mt-2 text-3xl font-black">Manage users</h1></div><div className="flex flex-col gap-3 sm:flex-row"><div className="relative flex-1"><Search className="absolute left-3 top-3 h-4 w-4 text-[#9a8b82]" /><input className="pizza-input pl-10" placeholder="Search by name or email" value={search} onChange={(e) => setSearch(e.target.value)} /></div><select className="pizza-input sm:w-48" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}><option value="all">All roles</option><option value="customer">Customers</option><option value="vendor">Vendors</option><option value="admin">Admins</option></select></div>
    {!data?.length ? <Empty text="No matching users." /> : <div className="overflow-hidden rounded-2xl border border-[#eee2d8] bg-white"><div className="overflow-x-auto"><table className="w-full min-w-[680px] text-left text-sm"><thead className="bg-[#fff6ef] text-xs uppercase tracking-wide text-[#8a766a]"><tr><th className="px-5 py-4">User</th><th className="px-5 py-4">Role</th><th className="px-5 py-4">Subscription</th><th className="px-5 py-4">Status</th><th className="px-5 py-4">Action</th></tr></thead><tbody className="divide-y divide-[#f1e8e1]">{data.map((user) => <tr key={user.id}><td className="px-5 py-4"><p className="font-bold">{user.name}</p><p className="text-xs text-muted">{user.email}</p></td><td className="px-5 py-4 capitalize">{user.role}</td><td className="px-5 py-4 capitalize">{user.subscriptionPlan || "—"}</td><td className="px-5 py-4"><Status value={user.isBlocked ? "blocked" : "active"} /></td><td className="px-5 py-4">{user.role !== "admin" && <button disabled={busyId === user.id} onClick={() => update(user.id, `/admin/users/${user.id}/block`, { blocked: !user.isBlocked })} className="inline-flex items-center gap-1 text-xs font-bold text-[#bd412c]">{user.isBlocked ? <><RotateCcw size={14} /> Unblock</> : <><Ban size={14} /> Block</>}</button>}</td></tr>)}</tbody></table></div></div>}</div>;

  if (type === "admin-items") return <div className="space-y-6"><div><p className="section-kicker">Content review</p><h1 className="mt-2 text-3xl font-black">Manage menu items</h1></div><div className="flex flex-col gap-3 sm:flex-row"><div className="relative flex-1"><Search className="absolute left-3 top-3 h-4 w-4 text-[#9a8b82]" /><input className="pizza-input pl-10" placeholder="Search item name or location" value={search} onChange={(e) => setSearch(e.target.value)} /></div><select className="pizza-input sm:w-48" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}><option value="all">All statuses</option>{["pending", "approved", "rejected", "inactive"].map((s) => <option key={s}>{s}</option>)}</select></div>
    {!data?.length ? <Empty text="No menu items found." /> : <div className="grid gap-4">{data.map((item) => <div key={item._id} className="soft-card flex flex-col gap-4 p-5 sm:flex-row"><img src={item.images?.[0]} alt="" className="h-36 w-full rounded-xl object-cover sm:w-44" /><div className="flex-1"><div className="flex flex-wrap items-center gap-2"><h2 className="font-extrabold">{item.itemName}</h2><Status value={item.status} /></div><p className="mt-1 text-xs text-muted">{item.vendor?.businessName || item.vendor?.name} · {item.category} · {item.location}</p><p className="mt-2 text-sm leading-6 text-muted">{item.description}</p><p className="mt-2 font-extrabold">{money(item.price)}</p><div className="mt-4 flex flex-wrap gap-2">{item.status === "pending" && <><button disabled={busyId === item._id} onClick={() => update(item._id, `/admin/menu-items/${item._id}/review`, { status: "approved" })} className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white">Approve</button><button disabled={busyId === item._id} onClick={() => update(item._id, `/admin/menu-items/${item._id}/review`, { status: "rejected" })} className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">Reject</button></>}{["inactive", "rejected"].includes(item.status) && <button disabled={busyId === item._id} onClick={() => update(item._id, `/admin/menu-items/${item._id}/review`, { status: "approved" })} className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white">{item.status === "rejected" ? "Approve again" : "Reactivate"}</button>}{item.status === "approved" && <button disabled={busyId === item._id} onClick={() => update(item._id, `/admin/menu-items/${item._id}/review`, { status: "inactive" })} className="pizza-btn-outline text-xs">Set inactive</button>}<button disabled={busyId === item._id} onClick={() => { if (window.confirm("Permanently delete this item?")) update(item._id, `/admin/menu-items/${item._id}`, null, "DELETE"); }} className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-50"><Trash2 size={14} /> Delete</button></div></div></div>)}</div>}</div>;

  if (type === "admin-transactions") return <div className="space-y-6"><div><p className="section-kicker">Subscription payments</p><h1 className="mt-2 text-3xl font-black">Transactions</h1><p className="mt-2 text-sm text-muted">Read-only payment history. Payment records are changed only by verified server events.</p></div>{!data?.length ? <Empty text="No subscription transactions yet." /> : <div className="overflow-hidden rounded-2xl border border-[#eee2d8] bg-white"><div className="overflow-x-auto"><table className="w-full min-w-[700px] text-left text-sm"><thead className="bg-[#fff6ef] text-xs uppercase tracking-wide text-[#8a766a]"><tr><th className="px-5 py-4">Vendor</th><th className="px-5 py-4">Plan</th><th className="px-5 py-4">Amount</th><th className="px-5 py-4">Status</th><th className="px-5 py-4">Date</th></tr></thead><tbody className="divide-y divide-[#f1e8e1]">{data.map((tx) => <tr key={tx._id}><td className="px-5 py-4"><p className="font-bold">{tx.vendor?.businessName || tx.vendor?.name || "Vendor"}</p><p className="text-xs text-muted">{tx.vendor?.email}</p></td><td className="px-5 py-4 capitalize">{tx.plan || "premium"}</td><td className="px-5 py-4 font-bold">{money(tx.amount)} {String(tx.currency || "usd").toUpperCase()}</td><td className="px-5 py-4"><Status value={tx.status} /></td><td className="px-5 py-4">{shortDate(tx.createdAt)}</td></tr>)}</tbody></table></div></div>}</div>;

  return <Empty text="This dashboard section is not available." />;
}

function OrderTimeline({ status }) {
  const terminal = ["rejected", "cancelled"].includes(status);
  const stages = ["Order placed", "Vendor response"];
  const activeIndex = status === "accepted" ? 1 : 0;
  return <div className="mt-5 rounded-xl bg-[#fff8f2] px-4 py-3">
    <p className="mb-3 text-[11px] font-extrabold uppercase tracking-wider text-[#8d7668]">Order progress</p>
    <div className="flex items-center">
      {stages.map((stage, index) => <div key={stage} className="flex flex-1 items-center last:flex-none">
        <div className="flex items-center gap-2"><span className={`grid h-6 w-6 place-items-center rounded-full text-[10px] font-black ${!terminal && index <= activeIndex ? "bg-[#bd412c] text-white" : "bg-[#eaded5] text-[#806f64]"}`}>{index + 1}</span><span className={`text-xs font-semibold ${!terminal && index <= activeIndex ? "text-[#5c3527]" : "text-[#98877c]"}`}>{stage}</span></div>
        {index === 0 && <span className={`mx-3 h-px flex-1 ${status === "accepted" ? "bg-[#bd412c]" : "bg-[#e8dbd1]"}`} />}
      </div>)}
    </div>
    {terminal && <p className="mt-3 text-xs font-bold capitalize text-rose-700">Request {status}. This order is closed.</p>}
  </div>;
}

function Empty({ text }) { return <div className="soft-card flex min-h-48 flex-col items-center justify-center px-6 py-10 text-center"><Package className="h-8 w-8 text-[#cf7358]" /><p className="mt-3 text-sm font-semibold text-[#75665d]">{text}</p></div>; }
