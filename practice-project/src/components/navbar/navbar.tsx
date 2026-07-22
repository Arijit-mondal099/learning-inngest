"use client"

import { useState, useCallback } from "react"
import { Loader2, Menu, CirclePlus } from "lucide-react"
import Link from "next/link"

import { authClient } from "@/lib/auth/auth-client"
import { buttonVariants } from "@/components/ui/button"
import { NotificationButton } from "./notification-button"
import { dummyNotifications } from "@/lib/dummy-notifications"
import { SearchInput } from "./search-input"
import { SearchModal } from "./search-modal"
import { NotificationModal } from "./notification-modal"
import { UserProfile } from "./user-profile"
import {
  SheetContent,
  SheetRoot,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

export function Navbar() {
  const [open, setOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const { data: session, isPending } = authClient.useSession()
  const [notifications, setNotifications] = useState(dummyNotifications)
  const unreadCount = notifications.filter((n) => !n.isRead).length

  const handleMarkRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)),
    )
  }, [])

  const handleMarkAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })))
  }, [])

  return (
    <header className="border-b border-border bg-background">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-6 lg:px-8">
        {/* Logo + Brand */}
        <Link href="/" className="flex items-center gap-3">
          <span className="text-base font-bold">ASK</span>
        </Link>

        {/* Right Section */}
        <div className="flex items-center gap-3">
          {/* Search */}
          <div className="hidden md:block">
            <SearchInput onClick={() => setSearchOpen(true)} />
          </div>

          {isPending ? (
            <Loader2 className="size-5 animate-spin text-muted-foreground" />
          ) : session?.user ? (
            <>
              <Link
                href="/questions/ask"
                className={buttonVariants({ variant: "default", size: "sm" })}
              >
                <CirclePlus className="size-4" />
                Ask Question
              </Link>
              <NotificationButton onClick={() => setNotifOpen(true)} unreadCount={unreadCount} />
              <UserProfile user={session.user} />
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/sign-in"
                className={buttonVariants({ variant: "default", size: "sm" })}
              >
                <CirclePlus className="size-4" />
                Ask Question
              </Link>
              <Link
                href="/sign-in"
                className={buttonVariants({ variant: "ghost", size: "sm" })}
              >
                Sign In
              </Link>
              <Link
                href="/sign-up"
                className={buttonVariants({ variant: "default", size: "sm" })}
              >
                Sign Up
              </Link>
            </div>
          )}

          {/* Mobile Hamburger */}
          <div className="md:hidden">
            <SheetRoot open={open} onOpenChange={setOpen}>
              <SheetTrigger
                className="inline-flex size-8 items-center justify-center rounded-xl border border-border bg-background text-sm font-medium whitespace-nowrap transition-all hover:bg-muted hover:text-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:translate-y-px disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4"
                aria-label="Open navigation menu"
              >
                <Menu className="size-4" />
              </SheetTrigger>
              <SheetContent>
                <SheetTitle className="sr-only">Navigation</SheetTitle>
                <div className="mt-8 flex flex-col gap-6">
                  {session?.user && (
                    <div className="flex items-center gap-3 border-b border-border pb-4">
                      <div className="flex size-10 items-center justify-center rounded-full bg-muted text-sm font-medium text-muted-foreground">
                        {session.user.name
                          ?.split(" ")
                          .map((n) => n[0])
                          .join("")
                          .toUpperCase()
                          .slice(0, 2) ?? "U"}
                      </div>
                      <div>
                        <p className="text-sm font-semibold">
                          {session.user.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {session.user.email}
                        </p>
                      </div>
                    </div>
                  )}
                  <Link
                    href="/questions/ask"
                    onClick={() => setOpen(false)}
                    className={buttonVariants({ variant: "default", size: "sm", className: "w-full" })}
                  >
                    <CirclePlus className="size-4" />
                    Ask Question
                  </Link>
                  <SearchInput
                    onClick={() => {
                      setOpen(false)
                      setSearchOpen(true)
                    }}
                  />
                  {!session?.user && (
                    <div className="flex flex-col gap-2 border-t border-border pt-4">
                      <Link
                        href="/sign-in"
                        onClick={() => setOpen(false)}
                        className={buttonVariants({
                          variant: "ghost",
                          size: "sm",
                        })}
                      >
                        Sign In
                      </Link>
                      <Link
                        href="/sign-up"
                        onClick={() => setOpen(false)}
                        className={buttonVariants({
                          variant: "default",
                          size: "sm",
                        })}
                      >
                        Sign Up
                      </Link>
                    </div>
                  )}
                </div>
              </SheetContent>
            </SheetRoot>
          </div>
        </div>
      </div>

      {/* Search Modal */}
      <SearchModal open={searchOpen} onOpenChange={setSearchOpen} />
      <NotificationModal
        open={notifOpen}
        onOpenChange={setNotifOpen}
        notifications={notifications}
        onMarkRead={handleMarkRead}
        onMarkAllRead={handleMarkAllRead}
      />
    </header>
  )
}
