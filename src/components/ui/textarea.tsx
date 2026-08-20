import * as React from "react";

import { cn } from "@/lib/utils";

const Textarea = React.forwardRef<HTMLTextAreaElement, React.ComponentProps<"textarea">>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          "flex min-h-[64px] w-full rounded-md border border-black/10 dark:border-white/[0.06] bg-black/20 dark:bg-white/[0.012] backdrop-blur-md px-3.5 py-2.5 text-base md:text-sm shadow-xs transition-all duration-200 placeholder:text-muted-foreground/60 hover:border-primary/30 hover:bg-black/30 dark:hover:bg-white/[0.03] focus-visible:bg-black/30 dark:focus-visible:bg-white/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:border-primary disabled:cursor-not-allowed disabled:opacity-50 text-foreground font-semibold",
          className,
        )}
        ref={ref}
        {...props}
      />
    );
  },
);
Textarea.displayName = "Textarea";

export { Textarea };
