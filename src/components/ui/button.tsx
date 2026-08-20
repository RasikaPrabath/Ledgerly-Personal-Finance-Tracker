import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-xs sm:text-sm font-bold cursor-pointer transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-white dark:bg-white dark:text-[#0c0d0e] border-0 hover:bg-primary-hover dark:hover:bg-slate-100 hover:scale-[1.02] active:scale-[0.98] shadow-md font-extrabold transition-all duration-200",
        destructive:
          "bg-red-500/15 text-red-600 dark:text-red-400 border border-red-500/30 hover:bg-red-500/25 hover:scale-[1.01] active:scale-[0.98] shadow-xs font-bold transition-all",
        outline:
          "border border-slate-300/60 dark:border-white/20 bg-white/5 dark:bg-white/5 backdrop-blur-md dark:text-white text-foreground hover:bg-white/10 hover:border-slate-400 dark:hover:border-white/40 shadow-xs transition-all duration-200",
        secondary:
          "border border-slate-300/60 dark:border-white/20 bg-white/5 text-secondary-foreground dark:bg-white/5 backdrop-blur-md dark:text-white hover:bg-white/10 hover:border-slate-400 dark:hover:border-white/40 shadow-xs transition-all duration-200",
        ghost:
          "text-foreground dark:text-white/90 hover:bg-white/10 dark:hover:bg-white/10 transition-all duration-150",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-4 py-2",
        sm: "h-8 px-3 text-xs font-semibold",
        lg: "h-10 px-6 text-sm font-bold",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
