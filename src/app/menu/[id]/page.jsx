"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { MapPin, ShieldCheck, ArrowLeft, BadgeCheck } from "lucide-react";
import { authClient } from "../../lib/auth-client";
import { apiRequest } from "../../lib/api";
import { money } from "../../lib/format";
import Spinner from "../../components/Spinner";
import DemoCheckout from "../../components/DemoCheckout";

export default function MenuDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deliveryDate, setDeliveryDate] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [message, setMessage] = useState("");
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    if (isPending) return;
    if (!user) { router.replace(`/login?next=${encodeURIComponent(`/menu/${id}`)}`); return; }
    apiRequest(`/menu-items/${id}`).then((result) => setItem(result.item)).catch((error) => toast.error(error.message)).finally(() => setLoading(false));
  }, [id, user, isPending, router]);

  const submitOrder = async () => {
    const cleanAddress = deliveryAddress.trim();
    const cleanMessage = message.trim();

    if (!deliveryDate) {
      toast.error("Please choose a delivery date.");
      return;
    }
    if (cleanAddress.length < 8) {
      toast.error("Please enter a complete delivery address (at least 8 characters).");
      return;
    }
    if (cleanAddress.length > 300) {
      toast.error("Delivery address must be 300 characters or fewer.");
      return;
    }
    if (cleanMessage.length > 500) {
      toast.error("Your delivery message must be 500 characters or fewer.");
      return;
    }

    setPlacing(true);
    try {
      await apiRequest("/orders", {
        method: "POST",
        body: JSON.stringify({
          itemId: id,
          deliveryDate,
          deliveryAddress: cleanAddress,
          message: cleanMessage,
        }),
      });
      toast.success("Your order request has been sent to the restaurant.");
      setCheckoutOpen(false);
      router.push("/dashboard/customer/orders");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setPlacing(false);
    }
  };

  if (isPending || loading) return <Spinner label="Loading menu details…" />;
  if (!user) return <Spinner label="Taking you to sign in…" />;
  if (!item) return <div className="container-site py-24 text-center"><h1 className="text-2xl font-black">Menu item not found</h1><p className="mt-2 text-sm text-muted">It may have been removed or is no longer available.</p><Link href="/browse" className="pizza-btn mt-6">Back to menu</Link></div>;

  return <div className="container-site py-12"><Link href="/browse" className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-[#bd412c]"><ArrowLeft size={16} /> Back to menu</Link><div className="grid gap-9 lg:grid-cols-[1.1fr_.9fr]"><div><div className="overflow-hidden rounded-[25px] bg-[#f2e7de]"><img src={item.images?.[0]} alt={item.itemName} className="aspect-[5/4] w-full object-cover" /></div>{item.images?.length > 1 && <div className="mt-3 grid grid-cols-4 gap-3">{item.images.slice(1, 5).map((image, i) => <img key={image} src={image} alt={`${item.itemName} ${i + 2}`} className="aspect-square w-full rounded-xl object-cover" />)}</div>}</div><div><div className="flex flex-wrap items-center gap-2"><span className="rounded-full bg-[#fff0e7] px-3 py-1 text-[10px] font-extrabold uppercase tracking-wide text-[#b9432d]">{item.category}</span>{item.vendor?.subscriptionPlan === "premium" && <span className="inline-flex items-center gap-1 rounded-full bg-[#fff6e6] px-3 py-1 text-[10px] font-extrabold uppercase tracking-wide text-[#936223]"><BadgeCheck size={12} /> Premium kitchen</span>}</div><h1 className="mt-4 font-serif text-4xl font-bold leading-tight">{item.itemName}</h1><p className="mt-3 flex items-center gap-2 text-sm text-muted"><MapPin size={16} /> {item.location}</p><p className="mt-5 text-3xl font-black text-[#bd412c]">{money(item.price)}</p><p className="mt-5 text-sm leading-7 text-[#6f6259]">{item.description}</p><div className="mt-6 rounded-2xl border border-[#eee2d8] bg-white p-4"><p className="text-xs font-bold uppercase tracking-wide text-[#9a7968]">Restaurant</p><p className="mt-1 font-extrabold">{item.vendor?.businessName || item.vendor?.name || "PizzaHub kitchen"}</p><p className="mt-1 text-xs text-muted">{item.vendor?.name}</p></div>
      {user.role === "customer" ? <div className="mt-7 rounded-2xl border border-[#eee2d8] bg-white p-5"><h2 className="text-lg font-extrabold">Place an order request</h2><p className="mt-1 text-xs leading-5 text-muted">Continue to checkout to choose your delivery date, address, and any special instructions.</p><button className="pizza-btn mt-4 w-full" type="button" onClick={() => setCheckoutOpen(true)}>Continue to checkout</button></div> : <div className="mt-7 rounded-2xl border border-[#eee2d8] bg-white p-5"><p className="text-sm font-bold">Ordering is available for customer accounts.</p><p className="mt-1 text-xs text-muted">Vendor and admin accounts can browse this item but cannot place customer orders.</p></div>}
      <p className="mt-4 flex items-center gap-2 text-[11px] text-muted"><ShieldCheck size={14} /> Only approved and available menu items can be ordered.</p>
    </div></div>{checkoutOpen && <DemoCheckout item={item} deliveryDate={deliveryDate} deliveryAddress={deliveryAddress} message={message} onDeliveryDateChange={setDeliveryDate} onDeliveryAddressChange={setDeliveryAddress} onMessageChange={setMessage} busy={placing} onClose={() => setCheckoutOpen(false)} onPay={submitOrder} />}</div>;
}
