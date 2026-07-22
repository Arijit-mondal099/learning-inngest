"use client"

import { LogOut, User } from "lucide-react"
import { useRouter } from "next/navigation"

import type { authClient } from "@/lib/auth/auth-client"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenuItem,
  DropdownMenuPopup,
  DropdownMenuPortal,
  DropdownMenuPositioner,
  DropdownMenuRoot,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

type SessionUser = NonNullable<
  NonNullable<ReturnType<typeof authClient.useSession>["data"]>["user"]
>

export function UserProfile({ user }: { user: SessionUser }) {
  const router = useRouter()

  const initials = user.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : user.email?.slice(0, 2).toUpperCase() ?? "U"

  async function handleSignOut() {
    const { error } = await (
      await import("@/lib/auth/auth-client")
    ).authClient.signOut()
    if (!error) {
      router.push("/")
      router.refresh()
    }
  }

  return (
    <DropdownMenuRoot>
      <DropdownMenuTrigger className="outline-none">
        <div className="flex cursor-pointer items-center gap-2 rounded-xl bg-muted/50 px-2.5 py-1.5 transition-colors hover:bg-muted">
          <Avatar className="size-8">
            <AvatarImage
              src={user.image ?? undefined}
              alt={user.name ?? "User"}
            />
            <AvatarFallback className="text-xs">{initials}</AvatarFallback>
          </Avatar>
          <div className="hidden max-w-24 truncate text-left sm:block">
            <p className="truncate text-sm font-medium">{user.name}</p>
          </div>
        </div>
      </DropdownMenuTrigger>
      <DropdownMenuPortal>
        <DropdownMenuPositioner side="bottom" align="end" className="mt-1">
          <DropdownMenuPopup>
            <DropdownMenuItem onClick={() => router.push("/profile")}>
              <User className="size-4" />
              Profile
            </DropdownMenuItem>
            <div className="-mx-1 my-1 h-px bg-border" />
            <DropdownMenuItem onClick={handleSignOut}>
              <LogOut className="size-4" />
              Sign Out
            </DropdownMenuItem>
          </DropdownMenuPopup>
        </DropdownMenuPositioner>
      </DropdownMenuPortal>
    </DropdownMenuRoot>
  )
}
