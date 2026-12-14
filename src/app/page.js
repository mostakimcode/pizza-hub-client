"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, BadgeCheck, ChefHat, Clock3, MapPin, ShieldCheck, Sparkles, Truck } from "lucide-react";
import { apiRequest } from "./lib/api";
import MenuCard from "./components/MenuCard";
import Spinner from "./components/Spinner";

const categories = [
  { name: "Classic Pizzas", icon: "🍕", description: "The timeless favourites" },
  { name: "Vegetarian Pizzas", icon: "🌿", description: "Fresh and full of flavour" },
  { name: "Meat Lovers", icon: "🥓", description: "Big, savoury toppings" },
  { name: "Specialty / Gourmet Pizzas", icon: "✨", description: "A little something different" },
  { name: "Sides & Appetizers", icon: "🥖", description: "The perfect extras" },
  { name: "Beverages & Desserts", icon: "🥤", description: "Finish on a sweet note" },
];

const benefits = [
  { icon: MapPin, title: "Local kitchens, closer to you", text: "Find independent pizza shops and discover what is cooking in your neighbourhood." },
  { icon: BadgeCheck, title: "Reviewed before going live", text: "Our team reviews menu submissions so the public menu stays curated and useful." },
  { icon: Clock3, title: "Clear order updates", text: "See when your request is pending, accepted, rejected, or cancelled." },
];

export default function HomePage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest("/menu-items?limit=6&sort=featured")
      .then((result) => setItems(result.items || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <section className="relative isolate overflow-hidden bg-[#2d211c] text-white">
        <div className="absolute inset-0 -z-10"><img src="https://images.unsplash.com/photo-1579751626657-72bc17010498?w=2000&auto=format&fit=crop" alt="Freshly baked pizza on a table" className="h-full w-full object-cover opacity-35" /><div className="absolute inset-0 bg-gradient-to-r from-[#261a15] via-[#2b1d17]/90 to-[#2b1d17]/35" /></div>
        <div className="container-site grid min-h-[590px] items-center gap-10 py-20 lg:grid-cols-[1.05fr_.95fr]">
          <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .65 }}>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold tracking-wide text-[#ffcfac]"><Sparkles size={14} /> GOOD FOOD, RIGHT AROUND THE CORNER</span>
            <h1 className="mt-7 max-w-2xl font-serif text-5xl font-semibold leading-[1.04] tracking-tight sm:text-6xl lg:text-[68px]">A good day starts with <span className="text-[#f3a36b]">great pizza.</span></h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-[#e5d4c8]">Meet the pizza spots in your neighbourhood. Find your next favourite, order in a few simple steps, and let the local kitchen take it from there.</p>
            <div className="mt-9 flex flex-wrap gap-3"><Link href="/browse" className="inline-flex items-center gap-2 rounded-xl bg-[#c9442e] px-6 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-black/20 transition hover:bg-[#ad3525]">Explore pizza menu <ArrowRight size={17} /></Link><Link href="/signup" className="rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-bold text-white hover:bg-white/15">Join PizzaHub</Link></div>
            <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-xs font-semibold text-[#d6c5b9]"><span className="flex items-center gap-2"><ShieldCheck size={15} className="text-[#f0a26c]" /> Reviewed menus</span><span className="flex items-center gap-2"><Truck size={15} className="text-[#f0a26c]" /> Simple delivery requests</span><span className="flex items-center gap-2"><ChefHat size={15} className="text-[#f0a26c]" /> Local restaurants</span></div>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: .96, rotate: 2 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ duration: .75, delay: .12 }} className="relative hidden lg:block">
            <div className="absolute -left-8 top-10 h-32 w-32 rounded-full border border-[#f3a36b]/30" /><div className="relative ml-auto max-w-[470px] overflow-hidden rounded-[32px] border border-white/15 bg-white/10 p-3 shadow-2xl backdrop-blur-sm"><img src="https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?w=1000&auto=format&fit=crop" alt="Neapolitan pizza fresh from the oven" className="h-[430px] w-full rounded-[25px] object-cover" /><div className="absolute bottom-7 left-7 right-7 rounded-2xl border border-white/30 bg-[#fffaf4]/95 p-4 text-[#2b211d] shadow-xl"><div className="flex items-center justify-between gap-3"><div><p className="text-[10px] font-extrabold uppercase tracking-[.16em] text-[#bf4a32]">The local pick</p><p className="mt-1 text-lg font-extrabold">Made fresh. Shared happily.</p></div><span className="grid h-11 w-11 place-items-center rounded-xl bg-[#fff0e7] text-2xl">🍕</span></div></div></div>
          </motion.div>
        </div>
      </section>

      <section className="container-site py-20">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><p className="section-kicker">Straight from the menu</p><h2 className="section-title mt-3">Featured favourites</h2><p className="mt-3 max-w-xl text-sm leading-7 text-muted">A few picks from approved and currently available restaurant menus.</p></div><Link href="/browse" className="inline-flex items-center gap-2 text-sm font-extrabold text-[#bd412c] hover:text-[#8e2d1f]">See all items <ArrowRight size={16} /></Link></div>
        {loading ? <Spinner label="Finding local favourites…" /> : items.length ? <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{items.slice(0, 6).map((item, index) => <motion.div key={item._id} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .12 }} transition={{ delay: index * .05 }}><MenuCard item={item} /></motion.div>)}</div> : <div className="soft-card mt-9 p-10 text-center"><p className="text-lg font-extrabold">The ovens are getting ready.</p><p className="mt-2 text-sm text-muted">There are no published items yet. Check back when local kitchens add their menus.</p></div>}
      </section>

      <section className="border-y border-[#f0e5dc] bg-[#fff4eb] py-20"><div className="container-site"><div className="mx-auto max-w-2xl text-center"><p className="section-kicker">Find your kind</p><h2 className="section-title mt-3">A slice for every craving</h2><p className="mt-3 text-sm leading-7 text-muted">From a familiar margherita to something a little adventurous, start with a category.</p></div><div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{categories.map((cat, i) => <Link key={cat.name} href={`/browse?category=${encodeURIComponent(cat.name)}`} className="group flex items-center gap-4 rounded-2xl border border-[#eedfd3] bg-white p-5 transition hover:-translate-y-1 hover:shadow-lg"><span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-[#fff0e7] text-3xl">{cat.icon}</span><span className="min-w-0 flex-1"><span className="block font-extrabold">{cat.name}</span><span className="mt-1 block text-xs text-muted">{cat.description}</span></span><ArrowRight size={17} className="text-[#bd412c] transition group-hover:translate-x-1" /></Link>)}</div></div></section>

      <section className="container-site py-20"><div className="grid items-center gap-12 lg:grid-cols-[.9fr_1.1fr]"><div><p className="section-kicker">Why PizzaHub</p><h2 className="section-title mt-3">More than a menu. A better local food experience.</h2><p className="mt-4 text-sm leading-7 text-muted">We bring neighbourhood pizza kitchens and hungry customers into one simple place, with clear menus and order updates.</p><Link href="/browse" className="pizza-btn mt-7">Find your next favourite <ArrowRight size={16} /></Link></div><div className="grid gap-4">{benefits.map(({ icon: Icon, title, text }, i) => <motion.div key={title} initial={{ opacity: 0, x: 14 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * .08 }} className="soft-card flex gap-4 p-5"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#fff0e7] text-[#bd412c]"><Icon size={21} /></span><div><h3 className="font-extrabold">{title}</h3><p className="mt-1 text-sm leading-6 text-muted">{text}</p></div></motion.div>)}</div></div></section>

      <section className="bg-[#30231d] py-20 text-white"><div className="container-site"><div className="mx-auto max-w-2xl text-center"><p className="section-kicker !text-[#efaa7f]">How PizzaHub works</p><h2 className="section-title mt-3">Three steps to a happier table.</h2></div><div className="mt-12 grid gap-5 md:grid-cols-3">{[{ n: "01", title: "Explore local menus", text: "Browse approved pizzas, sides, and drinks from nearby restaurants." }, { n: "02", title: "Place your request", text: "Choose a delivery date, add your address, and leave a helpful note." }, { n: "03", title: "Follow the update", text: "Your restaurant reviews the request and updates its order status." }].map((step) => <div key={step.n} className="rounded-2xl border border-white/10 bg-white/[.055] p-6"><p className="font-serif text-4xl text-[#e99b67]">{step.n}</p><h3 className="mt-5 text-lg font-extrabold">{step.title}</h3><p className="mt-2 text-sm leading-7 text-[#cbb9ac]">{step.text}</p></div>)}</div></div></section>

      <section className="container-site py-16"><div className="rounded-[26px] bg-[#f2dfd0] p-8 sm:p-11 lg:flex lg:items-center lg:justify-between"><div><p className="section-kicker">Run a pizza kitchen?</p><h2 className="mt-2 font-serif text-3xl font-bold">Bring your menu to PizzaHub.</h2><p className="mt-2 max-w-xl text-sm leading-7 text-[#79675b]">Create a restaurant profile, publish your menu for review, and manage incoming orders from one dashboard.</p></div><Link href="/signup" className="pizza-btn mt-6 lg:mt-0">Become a vendor <ArrowRight size={16} /></Link></div></section>
    </div>
  );
}
