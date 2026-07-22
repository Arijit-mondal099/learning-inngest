"use client"

import Link from "next/link"
import { ArrowRight, Sparkles } from "lucide-react"

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface SimilarQuestion {
  id: string
  title: string
  tag: string
  votes: number
  isAiAnswered: boolean
}

interface SimilarQuestionsProps {
  questions: SimilarQuestion[]
}

export function SimilarQuestions({ questions }: SimilarQuestionsProps) {
  return (
    <Card className="shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold">
          Similar Questions
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-1">
        {questions.map((q) => (
          <Link
            key={q.id}
            href={`/questions/${q.id}`}
            className="group flex items-start gap-2.5 rounded-lg px-2 py-2 transition-colors hover:bg-muted/50"
          >
            <ArrowRight className="mt-0.5 size-3 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground" />
            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 text-sm leading-snug group-hover:text-primary">
                {q.title}
              </p>
              <div className="mt-1 flex items-center gap-2">
                <Badge
                  variant="outline"
                  className="rounded-full px-2 py-0 text-[10px] font-normal"
                >
                  {q.tag}
                </Badge>
                <span className="text-[10px] text-muted-foreground">
                  {q.votes} votes
                </span>
                {q.isAiAnswered && (
                  <Sparkles className="size-2.5 text-emerald-500" />
                )}
              </div>
            </div>
          </Link>
        ))}
      </CardContent>
    </Card>
  )
}
