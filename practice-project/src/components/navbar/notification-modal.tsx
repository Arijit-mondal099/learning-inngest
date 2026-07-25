"use client"

import { useRouter } from "next/navigation"
import { ArrowUp, Bell, CheckCircle2, MessageSquare, CheckCheck } from "lucide-react"

type NotificationType = "answer" | "accepted" | "vote" | "system"

interface NotificationData {
  id: string
  type: NotificationType
  message: string
  questionId?: string
  questionTitle?: string
  isRead: boolean
  createdAt: string
}
import { cn } from "@/lib/utils"
import {
  Dialog,
  DialogContent,
  DialogOverlay,
  DialogPortal,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

interface NotificationModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  notifications: NotificationData[]
  onMarkRead: (id: string) => void
  onMarkAllRead: () => void
}

const iconMap: Record<NotificationType, typeof Bell> = {
  answer: MessageSquare,
  accepted: CheckCircle2,
  vote: ArrowUp,
  system: Bell,
}

export function NotificationModal({
  open,
  onOpenChange,
  notifications,
  onMarkRead,
  onMarkAllRead,
}: NotificationModalProps) {
  const router = useRouter()
  const unreadCount = notifications.filter((n) => !n.isRead).length

  function handleClick(n: NotificationData) {
    if (!n.isRead) {
      onMarkRead(n.id)
    }
    if (n.questionId) {
      onOpenChange(false)
      router.push(`/questions/${n.questionId}`)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogPortal>
        <DialogOverlay />
        <DialogContent
          className="fixed top-1/2 left-1/2 z-50 grid w-full max-w-lg -translate-x-1/2 -translate-y-1/2 gap-0 rounded-xl border bg-popover p-0 shadow-xl outline-none"
          showCloseButton={false}
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold">Notifications</h2>
              {unreadCount > 0 && (
                <span className="inline-flex items-center justify-center rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-medium text-primary-foreground leading-none">
                  {unreadCount}
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <Button
                variant="ghost"
                size="xs"
                onClick={onMarkAllRead}
                className="gap-1 text-xs text-muted-foreground"
              >
                <CheckCheck className="size-3" />
                Mark all read
              </Button>
            )}
          </div>

          {/* List */}
          <div className="max-h-96 overflow-y-auto">
            {notifications.length > 0 ? (
              <ul className="divide-y divide-border">
                {notifications.map((n) => {
                  const Icon = iconMap[n.type]
                  return (
                    <li key={n.id}>
                      <button
                        onClick={() => handleClick(n)}
                        className={cn(
                          "flex w-full cursor-pointer items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-muted",
                          !n.isRead && "bg-muted/40",
                        )}
                      >
                        <span
                          className={cn(
                            "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full",
                            n.type === "answer" && "bg-blue-500/10 text-blue-600 dark:text-blue-400",
                            n.type === "accepted" && "bg-green-500/10 text-green-600 dark:text-green-400",
                            n.type === "vote" && "bg-orange-500/10 text-orange-600 dark:text-orange-400",
                            n.type === "system" && "bg-muted text-muted-foreground",
                          )}
                        >
                          <Icon className="size-3.5" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p
                            className={cn(
                              "text-xs leading-snug",
                              !n.isRead && "font-medium",
                            )}
                          >
                            {n.message}
                            {n.questionTitle && (
                              <span className="text-muted-foreground">
                                {" "}&ldquo;{n.questionTitle}&rdquo;
                              </span>
                            )}
                          </p>
                          <p className="mt-0.5 text-[11px] text-muted-foreground">
                            {n.createdAt}
                          </p>
                        </div>
                        {!n.isRead && (
                          <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                        )}
                      </button>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <Bell className="mb-2 size-6 text-muted-foreground/50" />
                <p className="text-sm text-muted-foreground">
                  No notifications yet.
                </p>
              </div>
            )}
          </div>
        </DialogContent>
      </DialogPortal>
    </Dialog>
  )
}
