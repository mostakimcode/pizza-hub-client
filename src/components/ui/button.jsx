import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { cn } from "./cn";

const buttonStyles = cva("inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d96a4a] disabled:pointer-events-none disabled:opacity-50", {
  variants: {
    variant: {
      default: "bg-[#c9442e] text-white shadow-sm hover:bg-[#ad3525]",
      outline: "border border-[#eaded5] bg-white text-[#4b3930] hover:bg-[#fff2e9]",
      ghost: "text-[#65574f] hover:bg-[#fff0e7]",
      destructive: "bg-[#b9382a] text-white hover:bg-[#922a20]",
    },
    size: { default: "h-11 px-5", sm: "h-9 px-3", lg: "h-12 px-6", icon: "h-10 w-10" },
  },
  defaultVariants: { variant: "default", size: "default" },
});

export function Button({ className, variant, size, asChild = false, ...props }) {
  const Component = asChild ? Slot : "button";
  return <Component className={cn(buttonStyles({ variant, size }), className)} {...props} />;
}
