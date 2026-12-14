"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MapPin, ArrowUpRight, BadgeCheck, Heart } from "lucide-react";
import toast from "react-hot-toast";
import { authClient } from "../lib/auth-client";
import { apiRequest } from "../lib/api";
import { money } from "../lib/format";

export default function MenuCard({ item, isFavoritePage = false, onFavoriteRemoved }) {
  const { data: session } = authClient.useSession();
  const user = session?.user;
  const isCustomer = user?.role === "customer";
  const [isFavorite, setIsFavorite] = useState(isFavoritePage);
  const [savingFavorite, setSavingFavorite] = useState(false);

  useEffect(() => {
    if (isFavoritePage) return;
    setIsFavorite(Array.isArray(user?.favorites) && user.favorites.includes(String(item._id)));
  }, [isFavoritePage, user?.favorites, item._id]);

  const toggleFavorite = async () => {
    if (!user) {
      toast.error("Sign in as a customer to save favourites.");
      return;
    }
    if (!isCustomer) {
      toast.error("Favourites are available for customer accounts.");
      return;
    }

    setSavingFavorite(true);
    try {
      const method = isFavorite ? "DELETE" : "POST";
      await apiRequest(`/favorites/${item._id}`, { method });
      setIsFavorite(!isFavorite);
      toast.success(isFavorite ? "Removed from favourites." : "Saved to favourites.");
      if (isFavorite && isFavoritePage) onFavoriteRemoved?.(item._id);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSavingFavorite(false);
    }
  };

  return (
    <article className="soft-card group flex h-full flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#744024]/10">
      <div className="relative aspect-[4/3] overflow-hidden bg-[#f5e8df]">
        <img src={item.images?.[0] || "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=900"} alt={item.itemName} className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]" />
        {item.vendor?.subscriptionPlan === "premium" && <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#fff6e6] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-[#936223]"><BadgeCheck size={12} /> Premium</span>}
        <span className="absolute bottom-3 right-3 rounded-full bg-white/95 px-3 py-1.5 text-sm font-extrabold shadow-sm">{money(item.price)}</span>
        {(!user || isCustomer) && <button type="button" aria-label={isFavorite ? "Remove from favourites" : "Add to favourites"} title={isFavorite ? "Remove from favourites" : "Add to favourites"} disabled={savingFavorite} onClick={toggleFavorite} className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/95 text-[#bd412c] shadow-sm transition hover:scale-105 disabled:opacity-50">
          <Heart size={17} fill={isFavorite ? "currentColor" : "none"} />
        </button>}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2 flex items-center justify-between gap-2"><span className="rounded-full bg-[#fff0e7] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#b9432d]">{item.category}</span><span className="text-xs text-[#9a8b82]">{item.vendor?.businessName || item.vendor?.name || "Local kitchen"}</span></div>
        <h3 className="text-lg font-extrabold leading-snug">{item.itemName}</h3>
        <p className="mt-2 flex items-center gap-1.5 text-xs text-[#83766d]"><MapPin size={13} /> {item.location}</p>
        <p className="mt-3 line-clamp-2 text-sm leading-6 text-[#7a6d64]">{item.description}</p>
        <Link href={`/menu/${item._id}`} className="mt-5 inline-flex items-center justify-between border-t border-[#f0e7df] pt-4 text-sm font-bold text-[#bd412c] hover:text-[#8e2d1f]">View details <ArrowUpRight size={17} /></Link>
      </div>
    </article>
  );
}
