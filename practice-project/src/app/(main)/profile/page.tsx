"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowUp, Bot, CheckCircle2, Loader2, MessageSquare, PencilLine } from "lucide-react"

import { authClient } from "@/lib/auth/auth-client"
import { dummyQuestions } from "@/lib/dummy-questions"
import { dummyAnswers } from "@/lib/dummy-answers"
import type { AnswerData } from "@/lib/dummy-answers"
import { cn } from "@/lib/utils"
import { QuestionCard } from "@/components/question-card"
import { ProfileHeader } from "@/components/profile-header"
import { PaginationBar } from "@/components/pagination-bar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

const PER_PAGE = 10

interface UserAnswer extends AnswerData {
  questionId: string
  questionTitle: string
}

export default function ProfilePage() {
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()
  const [tab, setTab] = useState<"questions" | "answers">("questions")
  const [page, setPage] = useState(1)

  const user = session?.user

  const myQuestions = useMemo(() => {
    if (!user) return []
    return dummyQuestions.filter((q) => q.authorData.name === user.name)
  }, [user])

  const myAnswers = useMemo(() => {
    if (!user) return []
    const result: UserAnswer[] = []
    for (const [qId, answers] of Object.entries(dummyAnswers)) {
      const question = dummyQuestions.find((q) => q.id === qId)
      if (!question) continue
      for (const answer of answers) {
        if (answer.authorData.name === user.name) {
          result.push({ ...answer, questionId: qId, questionTitle: question.title })
        }
      }
    }
    return result
  }, [user])

  const currentData = tab === "questions" ? myQuestions : myAnswers
  const totalPages = Math.ceil(currentData.length / PER_PAGE)
  const safePage = Math.min(page, Math.max(totalPages, 1))
  const start = (safePage - 1) * PER_PAGE
  const pageData = currentData.slice(start, start + PER_PAGE)

  if (isPending) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!user) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4 text-center">
          <p className="text-base text-muted-foreground">
            Sign in to view your profile
          </p>
          <Button onClick={() => router.push("/sign-in")}>
            Sign In
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      {/* Profile Header */}
      <ProfileHeader
        user={user}
        questionsCount={myQuestions.length}
        answersCount={myAnswers.length}
      />

      {/* Tabs */}
      <div className="mt-6 flex items-center gap-1 rounded-lg border border-border bg-background p-0.5 w-fit">
        <button
          onClick={() => {
            setTab("questions")
            setPage(1)
          }}
          className={cn(
            "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
            tab === "questions"
              ? "bg-primary text-primary-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <PencilLine className="size-3.5" />
          Questions ({myQuestions.length})
        </button>
        <button
          onClick={() => {
            setTab("answers")
            setPage(1)
          }}
          className={cn(
            "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
            tab === "answers"
              ? "bg-primary text-primary-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <MessageSquare className="size-3.5" />
          Answers ({myAnswers.length})
        </button>
      </div>

      {/* Content */}
      <div className="mt-5 flex flex-col gap-3">
        {tab === "questions" ? (
          pageData.length > 0 ? (
            (pageData as typeof dummyQuestions).map((q) => (
              <QuestionCard key={q.id} {...q} />
            ))
          ) : (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-16">
              <PencilLine className="mb-2 size-8 text-muted-foreground/50" />
              <p className="text-sm text-muted-foreground">
                You haven&apos;t asked any questions yet.
              </p>
              <Button
                variant="link"
                className="mt-1 text-sm"
                onClick={() => router.push("/questions/ask")}
              >
                Ask your first question
              </Button>
            </div>
          )
        ) : pageData.length > 0 ? (
          (pageData as UserAnswer[]).map((answer) => (
            <Card key={answer.id} className="shadow-sm">
              <CardContent className="flex gap-4 p-4">
                {/* Vote sidebar */}
                <div className="flex shrink-0 flex-col items-center gap-1.5 min-w-12">
                  <ArrowUp className="size-4 text-muted-foreground" />
                  <span
                    className={cn(
                      "text-sm font-semibold leading-none",
                      answer.votes > 0
                        ? "text-primary"
                        : "text-muted-foreground",
                    )}
                  >
                    {answer.votes}
                  </span>
                  <ArrowUp className="size-4 rotate-180 text-muted-foreground" />
                  {answer.isAiGenerated && (
                    <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                      <Bot className="size-3" />
                      AI
                    </span>
                  )}
                  {answer.isAccepted && (
                    <span className="mt-1 text-green-600 dark:text-green-400">
                      <CheckCircle2 className="size-4" />
                    </span>
                  )}
                </div>

                {/* Content */}
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <Link
                    href={`/questions/${answer.questionId}`}
                    className="text-sm font-medium hover:text-primary line-clamp-1"
                  >
                    {answer.questionTitle}
                  </Link>
                  <p className="line-clamp-2 text-sm text-muted-foreground">
                    {answer.content}
                  </p>
                  <div className="mt-1.5 flex items-center gap-2 text-xs text-muted-foreground">
                    <span>answered {answer.createdAt}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-16">
            <MessageSquare className="mb-2 size-8 text-muted-foreground/50" />
            <p className="text-sm text-muted-foreground">
              You haven&apos;t posted any answers yet.
            </p>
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
