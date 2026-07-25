"use client"

import { useRouter } from "next/navigation"
import Image from "next/image"
import { ChevronUp, ChevronDown, Eye, Calendar } from "lucide-react"

import { authClient } from "@/lib/auth/auth-client"
import { useVoteQuestion } from "@/lib/mutations/votes"
import { cn } from "@/lib/utils"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { MarkdownRenderer } from "@/components/markdown-renderer"

interface QuestionDetailProps {
  questionId: string
  title: string
  body: string
  images: string[]
  tagsData: { id: string; name: string; slug: string }[]
  votes: number
  views: number
  isAiAnswered: boolean
  authorData: { name: string; image: string | null; role?: string }
  askedAt: string
}

export function QuestionDetail({
  questionId,
  title,
  body,
  tagsData,
  images = [],
  votes: initialVotes,
  views,
  authorData,
  askedAt,
}: QuestionDetailProps) {
  const router = useRouter()
  const { data: session } = authClient.useSession()
  const voteMutation = useVoteQuestion(questionId)
  const voteCount = initialVotes

  const initials = authorData.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)

  function formatCount(n: number): string {
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`
    if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, "")}k`
    return String(n)
  }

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
              voteCount > 0 ? "text-primary" : "text-muted-foreground",
            )}
          >
            {formatCount(voteCount)}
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
          <h1 className="text-4xl font-bold leading-tight tracking-tight">
            {title}
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Calendar className="size-3.5" />
              Asked {askedAt}
            </span>
            <span className="flex items-center gap-1.5">
              <Eye className="size-3.5" />
              {formatCount(views)} views
            </span>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            {tagsData.map((tag) => (
              <Badge
                key={tag.id}
                variant="outline"
                className="cursor-pointer rounded-full px-3 py-0.5 text-xs font-medium transition-colors hover:bg-muted"
              >
                {tag.name}
              </Badge>
            ))}
          </div>

          <div className="mt-6">
            <MarkdownRenderer content={body} />
          </div>

          {images.length > 0 && (
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {images.map((url, i) => (
                <a key={i} href={url} target="_blank" rel="noopener noreferrer">
                  <Image
                    src={url}
                    alt={`Question image ${i + 1}`}
                    width={400}
                    height={300}
                    className="h-48 w-full rounded-lg border border-border object-cover transition-opacity hover:opacity-90"
                  />
                </a>
              ))}
            </div>
          )}

          <Separator className="my-6" />
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">Asked by</span>
            <div className="flex items-center gap-2.5">
              <Avatar className="size-9">
                <AvatarFallback className="text-xs font-medium">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="text-sm font-semibold">{authorData.name}</p>
                {authorData.role && (
                  <p className="text-xs text-muted-foreground">
                    {authorData.role}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Card>
  )
}
