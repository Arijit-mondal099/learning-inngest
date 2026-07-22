"use client"

import { Button } from "@/components/ui/button"
import { Bell } from "lucide-react"

export function NotificationButton({
  onClick,
  unreadCount = 0,
}: {
  onClick?: () => void
  unreadCount?: number
}) {
  return (
    <Button
      variant="outline"
      size="icon"
      className="relative rounded-xl"
      aria-label="Notifications"
      onClick={onClick}
    >
      <Bell className="size-4" />
      {unreadCount > 0 && (
        <span className="absolute -top-0.5 -right-0.5 flex min-w-[18px] items-center justify-center rounded-full bg-destructive px-1 py-0.5 text-[10px] font-medium leading-none text-destructive-foreground">
          {unreadCount > 99 ? "99+" : unreadCount}
        </span>
      )}
    </Button>
  )
}
