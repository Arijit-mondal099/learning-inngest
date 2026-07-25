"use client"

import { use, useMemo } from "react"
import { notFound, useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"

import { authClient } from "@/lib/auth/auth-client"
import { useQuestion } from "@/lib/queries/questions"
import { formatRelativeTime } from "@/lib/time"
import { QuestionDetail } from "@/components/question-detail"
import { AnswerCard } from "@/components/answer-card"
import { AnswerForm } from "@/components/answer-form"
import { SimilarQuestions } from "@/components/similar-questions"
import { Button } from "@/components/ui/button"

interface Props {
  params: Promise<{ id: string }>
}

export default function QuestionPage({ params }: Props) {
  const { id } = use(params)
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()
  const { data, isLoading, error } = useQuestion(id)

  const question = data?.data
  const answers = (question as any)?.answers ?? []
  const tagsData = ((question as any)?.questionTags ?? []).map(
    (qt: any) => ({ id: qt.tag.id, name: qt.tag.name, slug: qt.tag.slug }),
  )
  const authorData = (question as any)?.author ?? { name: "Unknown", image: null }
  const similarQuestions = (question as any)?.similarQuestions ?? []

  const sorted = useMemo(
    () =>
      [...answers].sort((a: any, b: any) => {
        if (a.isAiGenerated && !b.isAiGenerated) return -1
        if (!a.isAiGenerated && b.isAiGenerated) return 1
        return b.votes - a.votes
      }),
    [answers],
  )

  const answerCount = answers.length

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted/30">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (error || !question) {
    notFound()
  }

  const q: any = question

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="mx-auto max-w-4xl px-4 py-8">
        <div className="space-y-8">
          <QuestionDetail
            questionId={id}
            title={q.title}
            body={q.body}
            images={q.images ?? []}
            tagsData={tagsData}
            votes={q.votes}
            views={q.views}
            isAiAnswered={q.aiAnswerGenerated}
            authorData={authorData}
            askedAt={formatRelativeTime(new Date(q.createdAt))}
          />

          {/* Answers Section */}
          <section>
            <h2 className="mb-5 text-xl font-bold">
              {answerCount}{" "}
              {answerCount === 1 ? "Answer" : "Answers"}
            </h2>

            {answerCount > 0 ? (
              <div className="flex flex-col gap-5">
                {sorted.map((answer: any) => (
                  <AnswerCard
                    key={answer.id}
                    answerId={answer.id}
                    questionId={id}
                    questionAuthorId={q.authorId}
                    content={answer.content}
                    images={answer.images ?? []}
                    authorData={answer.author ?? { name: "Unknown", image: null }}
                    isAiGenerated={answer.isAiGenerated}
                    isAccepted={answer.isAccepted}
                    votes={answer.votes}
                    createdAt={formatRelativeTime(new Date(answer.createdAt))}
                  />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-16">
                <p className="text-sm text-muted-foreground">
                  No answers yet.
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Be the first to answer this question!
                </p>
              </div>
            )}
          </section>

          {/* Answer Form */}
          <section>
            {isPending ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="size-5 animate-spin text-muted-foreground" />
              </div>
            ) : session?.user ? (
              <AnswerForm questionId={id} user={session.user} />
            ) : (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-12 text-center">
                <p className="text-sm text-muted-foreground">
                  Want to answer this question?
                </p>
                <Button
                  variant="default"
                  className="mt-3"
                  onClick={() => router.push("/sign-in")}
                >
                  Sign in to answer
                </Button>
              </div>
            )}
          </section>

          {similarQuestions.length > 0 && (
            <section>
              <SimilarQuestions questions={similarQuestions} />
            </section>
          )}
        </div>
      </div>
    </div>
  )
}
