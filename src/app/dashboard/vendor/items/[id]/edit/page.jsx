"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { ArrowLeft, ImagePlus } from "lucide-react";
import Spinner from "../../../../../components/Spinner";
import { apiRequest, uploadMenuImage } from "../../../../../lib/api";

const categories = ["Classic Pizzas", "Vegetarian Pizzas", "Meat Lovers", "Specialty / Gourmet Pizzas", "Sides & Appetizers", "Beverages & Desserts"];

export default function EditMenuItemPage() {
  const { id } = useParams();
  const router = useRouter();
  const [item, setItem] = useState(null);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    apiRequest("/vendor/menu-items")
      .then((items) => {
        const found = items.find((row) => String(row._id) === String(id));
        if (!found) throw new Error("This menu item was not found in your account.");
        setItem(found);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const submit = async (event) => {
    event.preventDefault();
    if (!item) return;
    setSaving(true);
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      const images = file ? [await uploadMenuImage(file)] : item.images;
      await apiRequest(`/vendor/menu-items/${id}`, {
        method: "PATCH",
        body: JSON.stringify({
          itemName: form.get("itemName"),
          category: form.get("category"),
          description: form.get("description"),
          price: Number(form.get("price")),
          location: form.get("location"),
          images,
        }),
      });
      toast.success("Menu item updated.");
      router.push("/dashboard/vendor/items");
    } catch (err) {
      setError(err.message || "Could not update this menu item.");
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner label="Loading your menu item…" />;
  if (!item) return <div className="soft-card p-7"><h1 className="text-xl font-black">Could not open this item</h1><p className="mt-2 text-sm text-muted">{error || "The item may have been removed."}</p><Link href="/dashboard/vendor/items" className="pizza-btn mt-5">Back to my menu</Link></div>;

  return <div className="mx-auto max-w-3xl">
    <Link href="/dashboard/vendor/items" className="inline-flex items-center gap-2 text-sm font-bold text-[#bd412c]"><ArrowLeft size={16} /> Back to my menu</Link>
    <div className="mt-5"><p className="section-kicker">Edit listing</p><h1 className="mt-2 text-3xl font-black">Update menu item</h1><p className="mt-2 text-sm text-muted">Changes to a published item may need another admin review.</p></div>
    <form onSubmit={submit} className="soft-card mt-7 space-y-5 p-6 sm:p-8">
      <label className="block"><span className="mb-1.5 block text-xs font-bold">Item name</span><input name="itemName" defaultValue={item.itemName} className="pizza-input" minLength={2} maxLength={80} required /></label>
      <div className="grid gap-4 sm:grid-cols-2"><label className="block"><span className="mb-1.5 block text-xs font-bold">Category</span><select name="category" defaultValue={item.category} className="pizza-input" required>{categories.map((category) => <option key={category}>{category}</option>)}</select></label><label className="block"><span className="mb-1.5 block text-xs font-bold">Price (USD)</span><input name="price" type="number" min="0.5" max="1000" step="0.01" defaultValue={item.price} className="pizza-input" required /></label></div>
      <label className="block"><span className="mb-1.5 block text-xs font-bold">Description</span><textarea name="description" defaultValue={item.description} className="pizza-input min-h-28 resize-y" minLength={10} maxLength={1000} required /></label>
      <label className="block"><span className="mb-1.5 block text-xs font-bold">Location (area / city)</span><input name="location" defaultValue={item.location} className="pizza-input" minLength={2} maxLength={120} required /></label>
      <div><span className="mb-2 block text-xs font-bold">Current image</span><img src={item.images?.[0]} alt={item.itemName} className="h-36 w-48 rounded-xl object-cover" /><label className="mt-4 flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-[#e7cdbd] bg-[#fff8f2] p-4"><ImagePlus className="text-[#bd412c]" size={20} /><span className="text-sm font-semibold">{file ? file.name : "Choose a replacement image (optional)"}</span><input className="sr-only" type="file" accept="image/*" onChange={(event) => setFile(event.target.files?.[0] || null)} /></label><p className="mt-2 text-[11px] text-muted">The new image will be uploaded to ImgBB before saving.</p></div>
      {error && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
      <button disabled={saving} className="pizza-btn w-full" type="submit">{saving ? "Saving changes…" : "Save changes"}</button>
    </form>
  </div>;
}
