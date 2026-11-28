"use client";

import * as React from "react";
import { Dialog as SheetPrimitive } from "radix-ui";
import { XIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const Sheet = (props: React.ComponentProps<typeof SheetPrimitive.Root>) => <SheetPrimitive.Root data-slot="sheet" {...props} />;
const SheetTrigger = (props: React.ComponentProps<typeof SheetPrimitive.Trigger>) => <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />;
const SheetClose = (props: React.ComponentProps<typeof SheetPrimitive.Close>) => <SheetPrimitive.Close data-slot="sheet-close" {...props} />;

function SheetContent({ className, children, side = "left", ...props }: React.ComponentProps<typeof SheetPrimitive.Content> & { side?: "left" | "right" | "bottom" }) {
  return (
    <SheetPrimitive.Portal>
      <SheetPrimitive.Overlay className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] data-[state=open]:animate-[sheet-fade_.2s_ease-out]" />
      <SheetPrimitive.Content
        data-slot="sheet-content"
        className={cn(
          "fixed z-50 flex flex-col gap-4 shadow-2xl outline-none",
          side === "left" && "inset-y-0 left-0 h-full w-[84%] max-w-[320px] data-[state=open]:animate-[sheet-left_.25s_cubic-bezier(.2,.8,.2,1)]",
          side === "right" && "inset-y-0 right-0 h-full w-[84%] max-w-[380px] data-[state=open]:animate-[sheet-right_.25s_cubic-bezier(.2,.8,.2,1)]",
          side === "bottom" && "inset-x-0 bottom-0 max-h-[85vh] rounded-t-[24px] data-[state=open]:animate-[sheet-up_.25s_cubic-bezier(.2,.8,.2,1)]",
          className,
        )}
        {...props}
      >
        {children}
        <SheetPrimitive.Close className="absolute right-4 top-4 grid size-8 place-items-center rounded-full opacity-80 transition-opacity hover:opacity-100 focus-visible:outline-none">
          <XIcon className="size-4" />
          <span className="sr-only">Close</span>
        </SheetPrimitive.Close>
      </SheetPrimitive.Content>
    </SheetPrimitive.Portal>
  );
}
const SheetTitle = ({ className, ...props }: React.ComponentProps<typeof SheetPrimitive.Title>) => <SheetPrimitive.Title className={cn("text-[16px] font-bold", className)} {...props} />;
const SheetDescription = ({ className, ...props }: React.ComponentProps<typeof SheetPrimitive.Description>) => <SheetPrimitive.Description className={cn("text-[13px] text-muted-foreground", className)} {...props} />;

export { Sheet, SheetTrigger, SheetClose, SheetContent, SheetTitle, SheetDescription };
