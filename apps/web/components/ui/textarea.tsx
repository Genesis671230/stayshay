import * as React from "react";
import { cn } from "@/lib/utils";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex min-h-[110px] w-full rounded-[14px] border border-border bg-white px-3.5 py-3 text-[15px] leading-relaxed text-ink outline-none transition-[color,box-shadow,border-color] placeholder:text-muted-foreground focus-visible:border-fresh focus-visible:ring-[3px] focus-visible:ring-ring/25 disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
