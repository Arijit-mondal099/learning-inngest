"use client"

import { useRouter } from "next/navigation"
import Image from "next/image"
import { ChevronUp, ChevronDown, Bot, CheckCircle2, Check } from "lucide-react"

import { authClient } from "@/lib/auth/auth-client"
import { useVoteAnswer } from "@/lib/mutations/votes"
import { useAcceptAnswer } from "@/lib/mutations/answers"
import { cn } from "@/lib/utils"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { MarkdownRenderer } from "@/components/markdown-renderer"

interface AnswerCardProps {
  answerId: string
  questionId: string
  questionAuthorId: string
  content: string
  images: string[]
  authorData: { name: string; image: string | null }
  isAiGenerated: boolean
  isAccepted: boolean
  votes: number
  createdAt: string
}

export function AnswerCard({
  answerId,
  questionId,
  questionAuthorId,
  content,
  images = [],
  authorData,
  isAiGenerated,
  isAccepted,
  votes: initialVotes,
  createdAt,
}: AnswerCardProps) {
  const router = useRouter()
  const { data: session } = authClient.useSession()
  const voteMutation = useVoteAnswer(answerId)
  const acceptMutation = useAcceptAnswer(questionId)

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
    voteMutation.mutate("up")
  }

  function handleDownvote() {
    if (!session?.user) {
      router.push("/sign-in")
      return
    }
    voteMutation.mutate("down")
  }

  function handleAccept() {
    if (!session?.user) return
    acceptMutation.mutate(answerId)
  }

  return (
    <Card className="overflow-hidden shadow-sm">
      <div className="flex">
        <div className="flex w-16 shrink-0 flex-col items-center gap-1.5 bg-muted/30 pt-6">
            <Button
              variant="ghost"
              size="icon-xs"
              className="rounded-lg transition-colors hover:bg-muted"
              onClick={handleUpvote}
            >
              <ChevronUp className="size-4" />
            </Button>
            <span
              className={cn(
                "text-base font-semibold tabular-nums leading-none",
                initialVotes > 0 ? "text-primary" : "text-muted-foreground",
              )}
            >
              {initialVotes}
            </span>
            <Button
              variant="ghost"
              size="icon-xs"
              className="rounded-lg transition-colors hover:bg-muted"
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

            {isAccepted ? (
              <Badge
                variant="secondary"
                className="gap-1.5 bg-green-500/10 px-3 py-1 text-xs font-medium text-green-600 dark:text-green-400"
              >
                <CheckCircle2 className="size-3.5" />
                Accepted Answer
              </Badge>
            ) : session?.user?.id === questionAuthorId && !isAiGenerated ? (
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5 text-xs"
                onClick={handleAccept}
              >
                <Check className="size-3.5" />
                Accept
              </Button>
            ) : null}
          </div>

          <div className="mt-5">
            <MarkdownRenderer content={content} />
          </div>

          {images.length > 0 && (
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {images.map((url, i) => (
                <a key={i} href={url} target="_blank" rel="noopener noreferrer">
                  <Image
                    src={url}
                    alt={`Answer image ${i + 1}`}
                    width={400}
                    height={300}
                    className="h-48 w-full rounded-lg border border-border object-cover transition-opacity hover:opacity-90"
                  />
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </Card>
  )
}
