"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { ChevronUp, ChevronDown, Bot, CheckCircle2 } from "lucide-react"

import { authClient } from "@/lib/auth/auth-client"
import { cn } from "@/lib/utils"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { MarkdownRenderer } from "@/components/markdown-renderer"

interface AnswerCardProps {
  content: string
  authorData: { name: string; image: string | null }
  isAiGenerated: boolean
  isAccepted: boolean
  votes: number
  createdAt: string
}

export function AnswerCard({
  content,
  authorData,
  isAiGenerated,
  isAccepted,
  votes: initialVotes,
  createdAt,
}: AnswerCardProps) {
  const router = useRouter()
  const { data: session } = authClient.useSession()
  const [userVote, setUserVote] = useState<"up" | "down" | null>(null)
  const [voteCount, setVoteCount] = useState(initialVotes)

  const initials = authorData.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)

  function handleUpvote() {
    if (!session?.user) {
      router.push("/sign-in")
      return
    }
    if (userVote === "up") {
      setUserVote(null)
      setVoteCount((v) => v - 1)
    } else {
      setUserVote("up")
      setVoteCount((v) => v + (userVote === "down" ? 2 : 1))
    }
  }

  function handleDownvote() {
    if (!session?.user) {
      router.push("/sign-in")
      return
    }
    if (userVote === "down") {
      setUserVote(null)
      setVoteCount((v) => v + 1)
    } else {
      setUserVote("down")
      setVoteCount((v) => v - (userVote === "up" ? 2 : 1))
    }
  }

  return (
    <Card className="overflow-hidden shadow-sm">
      <div className="flex">
        <div className="flex w-16 shrink-0 flex-col items-center gap-1.5 bg-muted/30 pt-6">
          <Button
            variant="ghost"
            size="icon-xs"
            className={cn(
              "rounded-lg transition-colors",
              userVote === "up"
                ? "text-orange-500 hover:text-orange-600"
                : "hover:bg-muted",
            )}
            onClick={handleUpvote}
          >
            <ChevronUp className="size-4" />
          </Button>
          <span
            className={cn(
              "text-base font-semibold tabular-nums leading-none",
              userVote === "up" && "text-orange-500",
              userVote === "down" && "text-destructive",
              !userVote && voteCount > 0 && "text-primary",
              !userVote && voteCount <= 0 && "text-muted-foreground",
            )}
          >
            {voteCount}
          </span>
          <Button
            variant="ghost"
            size="icon-xs"
            className={cn(
              "rounded-lg transition-colors",
              userVote === "down"
                ? "text-destructive hover:text-destructive"
                : "hover:bg-muted",
            )}
            onClick={handleDownvote}
          >
            <ChevronDown className="size-4" />
          </Button>
        </div>

        <div className="min-w-0 flex-1 p-6 pt-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {isAiGenerated ? (
              <Badge
                variant="secondary"
                className="gap-1.5 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400"
              >
                <Bot className="size-3.5" />
                AI Generated Answer
              </Badge>
            ) : (
              <div className="flex items-center gap-2.5">
                <Avatar className="size-8">
                  <AvatarFallback className="text-xs font-medium">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-medium">
                    Answered by{" "}
                    <span className="font-semibold">{authorData.name}</span>
                  </p>
                  <p className="text-xs text-muted-foreground">{createdAt}</p>
                </div>
              </div>
            )}

            {isAccepted && (
              <Badge
                variant="secondary"
                className="gap-1.5 bg-green-500/10 px-3 py-1 text-xs font-medium text-green-600 dark:text-green-400"
              >
                <CheckCircle2 className="size-3.5" />
                Accepted Answer
              </Badge>
            )}
          </div>

          <div className="mt-5">
            <MarkdownRenderer content={content} />
          </div>
        </div>
      </div>
    </Card>
  )
}
