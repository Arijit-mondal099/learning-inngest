"use client"

import { useMemo, useState } from "react"
import { Bot, Sparkles } from "lucide-react"

import { dummyQuestions } from "@/lib/dummy-questions"
import { dummyAnswers } from "@/lib/dummy-answers"
import { cn } from "@/lib/utils"
import { QuestionCard } from "@/components/question-card"
import { PaginationBar } from "@/components/pagination-bar"

const PER_PAGE = 10

type Filter = "all" | "unanswered" | "ai-answered"
type Sort = "newest" | "votes" | "popular"

export default function Home() {
  const [page, setPage] = useState(1)
  const [filter, setFilter] = useState<Filter>("all")
  const [sort, setSort] = useState<Sort>("newest")

  const filtered = useMemo(() => {
    let list = [...dummyQuestions]

    if (filter === "unanswered") {
      list = list.filter(
        (q) => !dummyAnswers[q.id] || dummyAnswers[q.id].length === 0,
      )
    } else if (filter === "ai-answered") {
      list = list.filter((q) => q.isAiAnswered)
    }

    if (sort === "votes") {
      list.sort((a, b) => b.votes - a.votes)
    } else if (sort === "popular") {
      list.sort((a, b) => b.views - a.views)
    }

    return list
  }, [filter, sort])

  const totalPages = Math.ceil(filtered.length / PER_PAGE)
  const safePage = Math.min(page, Math.max(totalPages, 1))
  const start = (safePage - 1) * PER_PAGE
  const questions = filtered.slice(start, start + PER_PAGE)

  const filters: { label: string; value: Filter }[] = [
    { label: "All", value: "all" },
    { label: "Unanswered", value: "unanswered" },
    { label: "AI Answered", value: "ai-answered" },
  ]

  const sorts: { label: string; value: Sort }[] = [
    { label: "Newest", value: "newest" },
    { label: "Votes", value: "votes" },
    { label: "Popular", value: "popular" },
  ]

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Questions</h1>
        <span className="text-sm text-muted-foreground">
          {filtered.length} question{filtered.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Filter + Sort bar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        {/* Filter tabs */}
        <div className="flex items-center gap-1 rounded-lg border border-border bg-background p-0.5">
          {filters.map((f) => (
            <button
              key={f.value}
              onClick={() => {
                setFilter(f.value)
                setPage(1)
              }}
              className={cn(
                "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                filter === f.value
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {f.value === "ai-answered" && <Bot className="size-3.5" />}
              {f.value === "unanswered" && <Sparkles className="size-3.5" />}
              {f.label}
            </button>
          ))}
        </div>

        {/* Sort toggle */}
        <div className="flex items-center gap-1 rounded-lg border border-border bg-background p-0.5">
          {sorts.map((s) => (
            <button
              key={s.value}
              onClick={() => {
                setSort(s.value)
                setPage(1)
              }}
              className={cn(
                "rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                sort === s.value
                  ? "bg-muted text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Question list */}
      <div className="flex flex-col gap-3">
        {questions.length > 0 ? (
          questions.map((q) => <QuestionCard key={q.id} {...q} />)
        ) : (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-16">
            <p className="text-sm text-muted-foreground">No questions found.</p>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-8">
          <PaginationBar
            currentPage={safePage}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  )
}
