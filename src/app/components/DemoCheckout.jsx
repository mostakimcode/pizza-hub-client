"use client";
import { ArrowRight, CheckCircle2, ShieldCheck, X, CalendarDays, MapPin } from "lucide-react";
import { money } from "../lib/format";

function getLocalToday() {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 10);
}

export default function DemoCheckout({
  item,
  deliveryDate,
  deliveryAddress,
  message,
  onDeliveryDateChange,
  onDeliveryAddressChange,
  onMessageChange,
  busy,
  onClose,
  onPay,
}) {
  if (!item) return null;

  const handleSubmit = (event) => {
    event.preventDefault();
    onPay();
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#211812]/65 p-3 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Demo checkout"
    >
      <div className="relative max-h-[96vh] w-full max-w-[550px] overflow-y-auto rounded-[22px] bg-[#fffaf6] p-6 shadow-2xl sm:p-8">
        <button
          type="button"
          onClick={onClose}
          disabled={busy}
          aria-label="Close checkout"
          className="absolute right-5 top-5 rounded-lg p-2 text-[#5d5048] hover:bg-[#f5ece5]"
        >
          <X size={19} />
        </button>

        <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#c9442e] text-white">
          <ShieldCheck size={21} />
        </div>
        <p className="mt-5 font-serif text-[30px] leading-tight text-[#2b211d]">
          Secure demo checkout
        </p>

        <div className="mt-5 flex items-center justify-between rounded-2xl border border-[#eae0d7] bg-white p-4">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#edf5ed] text-[#598363]">
              <ShieldCheck size={20} />
            </span>
            <div>
              <p className="text-sm font-bold">Demo payment</p>
              <p className="mt-1 text-xs text-[#897d74]">No real card or money is used</p>
            </div>
          </div>
          <span className="rounded-full bg-[#f8efd9] px-3 py-1.5 text-[10px] font-extrabold tracking-wider text-[#89693c]">
            TEST MODE
          </span>
        </div>

        <div className="mt-5 flex items-center gap-3 border-b border-[#eae0d7] pb-4">
          <img src={item.images?.[0]} alt="" className="h-14 w-14 rounded-xl object-cover" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold">{item.itemName}</p>
            <p className="mt-1 text-xs text-[#897d74]">
              {item.vendor?.businessName || item.vendor?.name || "PizzaHub kitchen"} · Delivery {deliveryDate || "Choose a date"}
            </p>
          </div>
          <strong className="text-sm">{money(item.price)}</strong>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <p className="text-sm font-extrabold text-[#2b211d]">Delivery information</p>
            <p className="mt-1 text-xs leading-5 text-[#897d74]">
              Choose when and where you want your order delivered.
            </p>
          </div>

          <label className="block">
            <span className="mb-1.5 flex items-center gap-2 text-xs font-bold text-[#4b3b32]">
              <CalendarDays size={14} /> Delivery date
            </span>
            <input
              className="pizza-input"
              type="date"
              min={getLocalToday()}
              value={deliveryDate}
              onChange={(event) => onDeliveryDateChange(event.target.value)}
              required
              disabled={busy}
            />
          </label>

          <label className="block">
            <span className="mb-1.5 flex items-center gap-2 text-xs font-bold text-[#4b3b32]">
              <MapPin size={14} /> Delivery address
            </span>
            <textarea
              className="pizza-input min-h-20 resize-y"
              value={deliveryAddress}
              onChange={(event) => onDeliveryAddressChange(event.target.value)}
              placeholder="House, road, area, city"
              minLength={8}
              maxLength={300}
              required
              disabled={busy}
            />
            <span className="mt-1 block text-[10px] text-[#897d74]">Enter at least 8 characters.</span>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-bold text-[#4b3b32]">
              Additional message <span className="font-normal text-[#897d74]">(optional)</span>
            </span>
            <textarea
              className="pizza-input min-h-16 resize-y"
              value={message}
              onChange={(event) => onMessageChange(event.target.value)}
              placeholder="Any delivery notes or special instructions?"
              maxLength={500}
              disabled={busy}
            />
          </label>

          <div className="rounded-2xl bg-gradient-to-br from-[#422d23] to-[#75402d] p-6 text-[#fff5ed] shadow-xl">
            <p className="text-[10px] font-bold tracking-[.18em] text-[#f3d0b9]">DEMO CARD</p>
            <p className="mt-6 font-mono text-xl font-bold tracking-widest">•••• &nbsp; •••• &nbsp; •••• &nbsp; 4242</p>
            <div className="mt-6 flex justify-between text-[10px] font-semibold text-[#f0d7c8]">
              <span>VISA</span><span>12/30</span>
            </div>
          </div>

          <p className="text-[11px] leading-5 text-[#85776e]">
            This checkout is for demonstration only. No payment is processed and no card details are collected.
          </p>

          <button
            type="submit"
            disabled={busy}
            className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#c9442e] py-4 text-sm font-extrabold text-white shadow-lg shadow-[#c9442e]/20 transition hover:bg-[#ad3525] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? "Placing your order…" : `Pay ${money(item.price)}`}
            <ArrowRight size={19} />
          </button>
        </form>

        <button
          type="button"
          onClick={onClose}
          disabled={busy}
          className="mt-4 w-full py-2 text-center text-sm font-semibold text-[#7d6d63] hover:text-[#c9442e]"
        >
          Back to order details
        </button>
        <div className="mt-4 flex items-center justify-center gap-2 text-[10px] text-[#9b8b81]">
          <CheckCircle2 size={13} /> Demo experience · No real payment
        </div>
      </div>
    </div>
  );
}
