"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowUp, Bot, CheckCircle2, Loader2, MessageSquare, PencilLine } from "lucide-react"

import { authClient } from "@/lib/auth/auth-client"
import { useUserProfile, useUserQuestions, useUserAnswers } from "@/lib/queries/users"
import { formatRelativeTime } from "@/lib/time"
import { cn } from "@/lib/utils"
import { QuestionCard } from "@/components/question-card"
import { ProfileHeader } from "@/components/profile-header"
import { PaginationBar } from "@/components/pagination-bar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

export default function ProfilePage() {
  const router = useRouter()
  const { data: session, isPending: sessionPending } = authClient.useSession()
  const [tab, setTab] = useState<"questions" | "answers">("questions")
  const [page, setPage] = useState(1)

  const user = session?.user

  const { data: profile, isLoading: profileLoading } = useUserProfile(user?.id ?? "")
  const { data: questionsRes, isLoading: questionsLoading } = useUserQuestions(user?.id ?? "", tab === "questions" ? page : 1)
  const { data: answersRes, isLoading: answersLoading } = useUserAnswers(user?.id ?? "", tab === "answers" ? page : 1)

  const questionsData = (questionsRes as any)?.data?.questions ?? []
  const answersData = (answersRes as any)?.data ?? []
  const profileData = profile?.data

  const questionCount = profileData?.profile?.questionCount ?? 0
  const answerCount = profileData?.profile?.answerCount ?? 0

  const questionsPagination = (questionsRes as any)?.data?.pagination ?? { page: 1, totalPages: 1 }
  const answersPagination = (answersRes as any)?.pagination ?? { page: 1, totalPages: 1 }

  const pagination = tab === "questions" ? questionsPagination : answersPagination
  const isLoading = tab === "questions" ? questionsLoading : answersLoading

  if (sessionPending) {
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

  function formatCount(n: number): string {
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`
    if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, "")}k`
    return String(n)
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <ProfileHeader
        user={{
          name: user.name ?? "",
          email: user.email ?? "",
          image: user.image,
        }}
        questionsCount={questionCount}
        answersCount={answerCount}
      />

      {profileLoading && (
        <div className="mt-6 flex justify-center">
          <Loader2 className="size-4 animate-spin text-muted-foreground" />
        </div>
      )}

      {/* Tabs */}
      <div className="mt-6 flex items-center gap-1 rounded-lg border border-border bg-background p-0.5 w-fit">
        <button
          onClick={() => { setTab("questions"); setPage(1) }}
          className={cn(
            "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
            tab === "questions"
              ? "bg-primary text-primary-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <PencilLine className="size-3.5" />
          Questions ({questionCount})
        </button>
        <button
          onClick={() => { setTab("answers"); setPage(1) }}
          className={cn(
            "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
            tab === "answers"
              ? "bg-primary text-primary-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <MessageSquare className="size-3.5" />
          Answers ({answerCount})
        </button>
      </div>

      {/* Content */}
      <div className="mt-5 flex flex-col gap-3">
        {isLoading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="size-5 animate-spin text-muted-foreground" />
          </div>
        ) : tab === "questions" ? (
          questionsData.length > 0 ? (
            questionsData.map((q: any) => (
              <QuestionCard
                key={q.id}
                id={q.id}
                title={q.title}
                description={q.body}
                tags={q.tags ?? []}
                votes={q.votes}
                views={q.views}
                isAiAnswered={q.aiAnswerGenerated}
                author={q.author?.name ?? "Unknown"}
                askedAt={formatRelativeTime(new Date(q.createdAt))}
              />
            ))
          ) : (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-16">
              <PencilLine className="mb-2 size-8 text-muted-foreground/50" />
              <p className="text-sm text-muted-foreground">
                You haven&apos;t asked any questions yet.
              </p>
              <Button variant="link" className="mt-1 text-sm" onClick={() => router.push("/questions/ask")}>
                Ask your first question
              </Button>
            </div>
          )
        ) : answersData.length > 0 ? (
          answersData.map((answer: any) => (
            <Card key={answer.id} className="shadow-sm">
              <CardContent className="flex gap-4 p-4">
                <div className="flex shrink-0 flex-col items-center gap-1.5 min-w-12">
                  <ArrowUp className="size-4 text-muted-foreground" />
                  <span className={cn("text-sm font-semibold leading-none", answer.votes > 0 ? "text-primary" : "text-muted-foreground")}>
                    {formatCount(answer.votes)}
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

                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <Link
                    href={`/questions/${answer.question?.id ?? answer.questionId}`}
                    className="text-sm font-medium hover:text-primary line-clamp-1"
                  >
                    {answer.question?.title ?? answer.questionTitle ?? "Untitled"}
                  </Link>
                  <p className="line-clamp-2 text-sm text-muted-foreground">
                    {answer.content}
                  </p>
                  <div className="mt-1.5 flex items-center gap-2 text-xs text-muted-foreground">
                    <span>answered {formatRelativeTime(new Date(answer.createdAt))}</span>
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
      {pagination.totalPages > 1 && (
        <div className="mt-8">
          <PaginationBar
            currentPage={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  )
}
