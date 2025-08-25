import * as React from "react";
import { cn } from "@/components/ui/utils";

const Card = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "rounded-xl border border-black/10 dark:border-white/15 bg-white/70 dark:bg-black/20 backdrop-blur p-4",
      className
    )}
    {...props}
  />
));
Card.displayName = "Card";

export { Card };
