"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal } from "lucide-react";
import { apiRequest } from "../lib/api";
import MenuCard from "../components/MenuCard";
import Spinner from "../components/Spinner";

const categoryOptions = ["Classic Pizzas", "Vegetarian Pizzas", "Meat Lovers", "Specialty / Gourmet Pizzas", "Sides & Appetizers", "Beverages & Desserts"];

function BrowseContent() {
  const searchParams = useSearchParams();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(searchParams.get("category") || "all");
  const [location, setLocation] = useState("");
  const [sort, setSort] = useState("newest");
  const [message, setMessage] = useState("");
  const firstLoad = useRef(true);

  useEffect(() => { setCategory(searchParams.get("category") || "all"); }, [searchParams]);
  useEffect(() => {
    const delay = firstLoad.current ? 0 : 250;
    const timer = setTimeout(async () => {
      firstLoad.current = false;
      setLoading(true); setMessage("");
      try {
        const params = new URLSearchParams();
        if (query.trim()) params.set("q", query.trim());
        if (category !== "all") params.set("category", category);
        if (location.trim()) params.set("location", location.trim());
        params.set("sort", sort); params.set("limit", "60");
        const result = await apiRequest(`/menu-items?${params.toString()}`, { skipAuth: true });
        setItems(result.items || []);
      } catch (error) { setMessage(error.message); setItems([]); }
      finally { setLoading(false); }
    }, delay);
    return () => clearTimeout(timer);
  }, [query, category, location, sort]);

  return <div className="container-site py-14"><div className="max-w-3xl"><p className="section-kicker">Browse the menu</p><h1 className="section-title mt-3">Find a pizza worth staying in for.</h1><p className="mt-4 text-sm leading-7 text-muted">Search by name, narrow the menu by category or location, and sort by the price that suits you.</p></div>
    <div className="soft-card mt-9 grid gap-3 p-4 md:grid-cols-[1.4fr_1fr_1fr_1fr]"><label className="relative"><span className="mb-1.5 block text-xs font-bold text-[#6e5e54]">Search by name</span><Search size={16} className="absolute left-3 top-[39px] text-[#9b8c82]" /><input className="pizza-input pl-9" placeholder="    Try pepperoni" value={query} onChange={(e) => setQuery(e.target.value)} /></label><label><span className="mb-1.5 block text-xs font-bold text-[#6e5e54]">Category</span><select className="pizza-input" value={category} onChange={(e) => setCategory(e.target.value)}><option value="all">All categories</option>{categoryOptions.map((option) => <option key={option}>{option}</option>)}</select></label><label><span className="mb-1.5 block text-xs font-bold text-[#6e5e54]">Location</span><input className="pizza-input" placeholder="Area or city" value={location} onChange={(e) => setLocation(e.target.value)} /></label><label><span className="mb-1.5 block text-xs font-bold text-[#6e5e54]">Sort by</span><select className="pizza-input" value={sort} onChange={(e) => setSort(e.target.value)}><option value="newest">Newest first</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option></select></label></div>
    <div className="mt-8 flex items-center justify-between"><p className="text-sm font-semibold text-[#62554c]">{loading ? "Searching the menu…" : `${items.length} menu item${items.length === 1 ? "" : "s"} found`}</p><span className="inline-flex items-center gap-1.5 text-xs text-muted"><SlidersHorizontal size={14} /> Approved & available items</span></div>
    {loading ? <Spinner label="Loading menu items…" /> : message ? <div className="soft-card mt-5 p-8 text-center text-sm text-rose-700">{message}</div> : items.length ? <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{items.map((item) => <MenuCard key={item._id} item={item} />)}</div> : <div className="soft-card mt-5 p-12 text-center"><p className="text-lg font-extrabold">Nothing on this slice yet.</p><p className="mt-2 text-sm text-muted">Try a different search or clear one of the filters.</p><button className="pizza-btn-outline mt-5" onClick={() => { setQuery(""); setCategory("all"); setLocation(""); setSort("newest"); }}>Clear filters</button></div>}
  </div>;
}

export default function BrowsePage() { return <Suspense fallback={<Spinner />}><BrowseContent /></Suspense>; }
