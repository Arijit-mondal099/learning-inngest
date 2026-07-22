"use client"

import Link from "next/link"
import { ArrowUp, ArrowDown, Eye, Bot } from "lucide-react"

import { cn } from "@/lib/utils"
import { Card, CardContent } from "@/components/ui/card"

function formatCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, "")}k`
  return String(n)
}

interface QuestionCardProps {
  id: string
  title: string
  description: string
  tags: string[]
  votes: number
  views: number
  isAiAnswered: boolean
  author: string
  askedAt: string
}

export function QuestionCard({
  id,
  title,
  description,
  tags,
  votes,
  views,
  isAiAnswered,
  author,
  askedAt,
}: QuestionCardProps) {
  return (
    <Link href={`/questions/${id}`} className="block">
      <Card className="cursor-pointer transition-colors hover:bg-muted/30">
        <CardContent className="flex gap-4 p-4">
          {/* Stats Sidebar */}
          <div className="flex shrink-0 flex-col items-center gap-1.5 min-w-12">
            <ArrowUp className="size-4 text-muted-foreground" />
            <span
              className={cn(
                "text-sm font-semibold leading-none",
                votes > 0
                  ? "text-primary"
                  : "text-muted-foreground",
              )}
            >
              {formatCount(votes)}
            </span>
            <ArrowDown className="size-4 text-muted-foreground" />

            {isAiAnswered && (
              <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                <Bot className="size-3" />
                AI
              </span>
            )}

            <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
              <Eye className="size-3.5" />
              <span>{formatCount(views)}</span>
            </div>
          </div>

          {/* Content */}
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            {/* Title */}
            <div className="text-base font-semibold leading-tight">
              <span className="line-clamp-1 hover:text-primary">{title}</span>
            </div>

            {/* Description */}
            <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">
              {description}
            </p>

            {/* Footer */}
            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md bg-muted/50 px-2 py-0.5 text-xs font-medium text-muted-foreground"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <span className="shrink-0 text-xs text-muted-foreground">
                asked {askedAt} by {author}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
