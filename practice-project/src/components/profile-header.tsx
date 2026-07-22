"use client"

import { CalendarDays, MessageSquare, PencilLine } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

interface ProfileHeaderProps {
  user: {
    name: string
    email: string
    image?: string | null
  }
  questionsCount: number
  answersCount: number
}

export function ProfileHeader({
  user,
  questionsCount,
  answersCount,
}: ProfileHeaderProps) {
  const initials = user.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "U"

  return (
    <div className="rounded-xl border bg-background p-6 shadow-sm">
      <div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-6">
        <Avatar className="size-16 sm:size-20">
          <AvatarImage src={user.image ?? undefined} alt={user.name} />
          <AvatarFallback className="text-lg sm:text-xl">
            {initials}
          </AvatarFallback>
        </Avatar>

        <div className="flex flex-1 flex-col items-center text-center sm:items-start sm:text-left">
          <h1 className="text-xl font-bold sm:text-2xl">{user.name}</h1>
          <p className="text-sm text-muted-foreground">{user.email}</p>

          <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <CalendarDays className="size-3.5" />
              Member
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-5">
          <div className="flex flex-col items-center gap-0.5">
            <span className="text-xl font-bold">{questionsCount}</span>
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <PencilLine className="size-3" />
              Questions
            </span>
          </div>
          <div className="h-8 w-px bg-border" />
          <div className="flex flex-col items-center gap-0.5">
            <span className="text-xl font-bold">{answersCount}</span>
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <MessageSquare className="size-3" />
              Answers
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
