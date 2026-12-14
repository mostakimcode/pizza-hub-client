import { cn } from "./cn";

export function Card({ className, ...props }) { return <div className={cn("rounded-2xl border border-[#eee2d8] bg-white shadow-[0_12px_35px_#59311a08]", className)} {...props} />; }
export function CardHeader({ className, ...props }) { return <div className={cn("flex flex-col gap-1 p-5", className)} {...props} />; }
export function CardTitle({ className, ...props }) { return <h3 className={cn("font-bold tracking-tight", className)} {...props} />; }
export function CardContent({ className, ...props }) { return <div className={cn("px-5 pb-5", className)} {...props} />; }
