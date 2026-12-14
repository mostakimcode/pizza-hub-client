import Link from "next/link";
import { FaPizzaSlice, FaEnvelope, FaMapMarkerAlt, FaInstagram, FaFacebook } from "react-icons/fa";

export default function Footer() {
  return (
    <footer className="mt-20 bg-[#2d211c] text-[#f9eee4]">
      <div className="container-site grid gap-10 py-14 md:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <Link href="/" className="flex items-center gap-2 text-2xl font-black"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#c9442e]"><FaPizzaSlice size={22} /></span>Pizza<span className="-ml-2 text-[#ed9a59]">Hub</span></Link>
          <p className="mt-4 max-w-sm text-sm leading-7 text-[#c9b8ac]">Good pizza should never be hard to find. Discover neighbourhood kitchens and order something worth sharing.</p>
          <div className="mt-5 flex gap-3"><a href="#instagram" aria-label="Instagram" className="rounded-full bg-white/10 p-2.5 hover:bg-white/20"><FaInstagram size={17} /></a><a href="#facebook" aria-label="Facebook" className="rounded-full bg-white/10 p-2.5 hover:bg-white/20"><FaFacebook size={17} /></a></div>
        </div>
        <div><h3 className="font-bold">Explore</h3><div className="mt-4 flex flex-col gap-3 text-sm text-[#c9b8ac]"><Link href="/" className="hover:text-white">Home</Link><Link href="/browse" className="hover:text-white">Browse menu</Link><Link href="/signup" className="hover:text-white">Become a vendor</Link></div></div>
        <div><h3 className="font-bold">Get in touch</h3><div className="mt-4 flex flex-col gap-3 text-sm text-[#c9b8ac]"><span className="flex items-center gap-2"><FaEnvelope size={15} /> hello@pizzahub.example</span><span className="flex items-center gap-2"><FaMapMarkerAlt size={15} /> Serving local neighbourhoods</span></div></div>
      </div>
      <div className="border-t border-white/10"><div className="container-site flex flex-col gap-2 py-5 text-xs text-[#bba99d] sm:flex-row sm:items-center sm:justify-between"><span>© {new Date().getFullYear()} PizzaHub. Made for pizza people.</span><span>Fresh choices. Local kitchens. Easy ordering.</span></div></div>
    </footer>
  );
}
