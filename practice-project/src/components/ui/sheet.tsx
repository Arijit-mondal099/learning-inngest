"use client"

import { Dialog } from "@base-ui/react/dialog"

import { cn } from "@/lib/utils"
import { X } from "lucide-react"

function SheetRoot(props: React.ComponentProps<typeof Dialog.Root>) {
  return <Dialog.Root {...props} />
}

function SheetTrigger(props: React.ComponentProps<typeof Dialog.Trigger>) {
  return <Dialog.Trigger {...props} />
}

function SheetClose(props: React.ComponentProps<typeof Dialog.Close>) {
  return <Dialog.Close {...props} />
}

interface SheetContentProps
  extends Omit<React.ComponentProps<typeof Dialog.Popup>, "children"> {
  side?: "left" | "right"
  children?: React.ReactNode
}

function SheetContent({
  className,
  children,
  side = "right",
  ...props
}: SheetContentProps) {
  return (
    <Dialog.Portal>
      <Dialog.Backdrop
        data-slot="sheet-backdrop"
        className={cn(
          "fixed inset-0 bg-black/50 transition-opacity duration-200",
          "opacity-0 data-open:opacity-100 data-starting-style:opacity-0 data-ending-style:opacity-0",
        )}
      />
      <Dialog.Popup
        data-slot="sheet-popup"
        className={cn(
          "fixed inset-y-0 z-50 flex w-full max-w-sm flex-col gap-4 bg-background p-6 shadow-xl transition-transform duration-200",
          side === "right" &&
            "right-0 translate-x-full data-open:translate-x-0 data-starting-style:translate-x-full data-ending-style:translate-x-full",
          side === "left" &&
            "left-0 -translate-x-full data-open:translate-x-0 data-starting-style:-translate-x-full data-ending-style:-translate-x-full",
          className,
        )}
        {...props}
      >
        {children}
        <Dialog.Close className="absolute top-4 right-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
          <X className="size-4" />
          <span className="sr-only">Close</span>
        </Dialog.Close>
      </Dialog.Popup>
    </Dialog.Portal>
  )
}

function SheetTitle({
  className,
  ...props
}: React.ComponentProps<typeof Dialog.Title>) {
  return (
    <Dialog.Title
      data-slot="sheet-title"
      className={cn("text-lg font-semibold", className)}
      {...props}
    />
  )
}

function SheetDescription({
  className,
  ...props
}: React.ComponentProps<typeof Dialog.Description>) {
  return (
    <Dialog.Description
      data-slot="sheet-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  SheetRoot,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetDescription,
}
