"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { ArrowLeft, UploadCloud } from "lucide-react";
import Link from "next/link";
import { apiRequest, uploadMenuImage } from "../../../../lib/api";
import { Button } from "../../../../../components/ui/button";

const categories = ["Classic Pizzas", "Vegetarian Pizzas", "Meat Lovers", "Specialty / Gourmet Pizzas", "Sides & Appetizers", "Beverages & Desserts"];
const draftKey = "pizzahub-new-menu-item-draft";

export default function AddMenuItemPage() {
  const router = useRouter();
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const formRef = useRef(null);

  useEffect(() => {
    const savedDraft = sessionStorage.getItem(draftKey);
    if (savedDraft) {
      try {
        const parsedDraft = JSON.parse(savedDraft);
        if (parsedDraft && typeof parsedDraft === "object") {
          Object.entries(parsedDraft).forEach(([name, value]) => {
            const field = formRef.current?.elements.namedItem(name);
            if (field && typeof value === "string") field.value = value;
          });
        }
      } catch {
        sessionStorage.removeItem(draftKey);
      }
    }
  }, []);

  const saveDraft = (event) => {
    const values = Array.from(new FormData(event.currentTarget).entries())
      .filter(([, value]) => typeof value === "string");
    sessionStorage.setItem(draftKey, JSON.stringify(Object.fromEntries(values)));
  };

  const submit = async (event) => {
    event.preventDefault(); setLoading(true); setError("");
    const form = new FormData(event.currentTarget);
    if (!files.length) { setError("Upload at least one item image."); setLoading(false); return; }
    try {
      const images = [];
      for (const file of files) images.push(await uploadMenuImage(file));
      await apiRequest("/vendor/menu-items", { method: "POST", body: JSON.stringify({ itemName: form.get("itemName"), category: form.get("category"), description: form.get("description"), price: Number(form.get("price")), location: form.get("location"), images }) });
      sessionStorage.removeItem(draftKey);
      toast.success("Menu item submitted for admin review.");
      router.push("/dashboard/vendor/items");
    } catch (err) { setError(err.message || "Could not save the menu item."); toast.error(err.message); }
    finally { setLoading(false); }
  };

  return <div className="mx-auto max-w-3xl"><Link href="/dashboard/vendor/items" className="inline-flex items-center gap-2 text-sm font-bold text-[#bd412c]"><ArrowLeft size={16} /> Back to my menu</Link><div className="mt-5"><p className="section-kicker">New listing</p><h1 className="mt-2 text-3xl font-black">Add a menu item</h1><p className="mt-2 text-sm text-muted">Submissions are set to Pending until an admin approves them.</p></div><form ref={formRef} onChange={saveDraft} onSubmit={submit} className="soft-card mt-7 space-y-5 p-6 sm:p-8"><label className="block"><span className="mb-1.5 block text-xs font-bold">Item name</span><input name="itemName" className="pizza-input" placeholder="e.g. Roasted Garden Margherita" minLength={2} maxLength={80} required /></label><div className="grid gap-4 sm:grid-cols-2"><label className="block"><span className="mb-1.5 block text-xs font-bold">Category</span><select name="category" className="pizza-input" required defaultValue=""><option value="" disabled>Select category</option>{categories.map((c) => <option key={c}>{c}</option>)}</select></label><label className="block"><span className="mb-1.5 block text-xs font-bold">Price (USD)</span><input name="price" type="number" min="0.5" max="1000" step="0.01" className="pizza-input" placeholder="12.50" required /></label></div><label className="block"><span className="mb-1.5 block text-xs font-bold">Description</span><textarea name="description" className="pizza-input min-h-28 resize-y" minLength={10} maxLength={1000} placeholder="Tell customers what makes this item special…" required /></label><label className="block"><span className="mb-1.5 block text-xs font-bold">Location (area / city)</span><input name="location" className="pizza-input" placeholder="Dhanmondi, Dhaka" required /></label><div><span className="mb-1.5 block text-xs font-bold">Item images <span className="font-normal text-muted">(required · up to 5)</span></span><label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#e7cdbd] bg-[#fff8f2] p-7 text-center hover:bg-[#fff1e7]"><UploadCloud size={26} className="text-[#bd412c]" /><span className="mt-2 text-sm font-bold">Choose image files</span><span className="mt-1 text-[11px] text-muted">JPG, PNG or WEBP · up to 5 MB each</span><input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => setFiles(Array.from(e.target.files || []).slice(0, 5))} /></label>{files.length > 0 && <div className="mt-3 flex flex-wrap gap-2">{files.map((file) => <span key={`${file.name}-${file.size}`} className="rounded-full bg-[#fff0e7] px-3 py-1.5 text-xs font-semibold text-[#a8422e]">{file.name}</span>)}</div>}</div>{error && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}<div className="rounded-xl bg-[#fff6ef] p-4 text-xs leading-6 text-[#786458]">Your item will be saved with Pending status. It will appear in the public menu only after admin approval.</div><Button disabled={loading} className="w-full" type="submit">{loading ? "Uploading and submitting…" : "Submit menu item"}</Button></form></div>;
}
