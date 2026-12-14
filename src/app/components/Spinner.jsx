export default function Spinner({ label = "Loading…" }) {
  return <div className="flex min-h-48 items-center justify-center"><div className="text-center"><div className="mx-auto h-9 w-9 animate-spin rounded-full border-[3px] border-[#f0d6c9] border-t-[#c9442e]" /><p className="mt-3 text-sm font-medium text-[#786d66]">{label}</p></div></div>;
}
