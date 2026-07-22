"use client"

import { use } from "react"
import { notFound, useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"

import { authClient } from "@/lib/auth/auth-client"
import { getQuestionById, dummyQuestions } from "@/lib/dummy-questions"
import { dummyAnswers } from "@/lib/dummy-answers"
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

  const question = getQuestionById(id)
  if (!question) {
    notFound()
  }

  const answers = dummyAnswers[id] ?? []

  const sorted = [...answers].sort((a, b) => {
    if (a.isAiGenerated && !b.isAiGenerated) return -1
    if (!a.isAiGenerated && b.isAiGenerated) return 1
    return b.votes - a.votes
  })

  const answerCount = answers.length

  const similarQuestions = dummyQuestions
    .filter(
      (q) =>
        q.id !== id &&
        q.tagsData.some((t) =>
          question.tagsData.some((qt) => qt.id === t.id),
        ),
    )
    .slice(0, 5)
    .map((q) => ({
      id: q.id,
      title: q.title,
      tag: q.tagsData[0]?.name ?? "",
      votes: q.votes,
      isAiAnswered: q.isAiAnswered,
    }))

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="mx-auto max-w-4xl px-4 py-8">
        <div className="space-y-8">
          <QuestionDetail
            title={question.title}
            body={question.body}
            tagsData={question.tagsData}
            votes={question.votes}
            views={question.views}
            isAiAnswered={question.isAiAnswered}
            authorData={question.authorData}
            askedAt={question.askedAt}
          />

          {/* Answers Section */}
          <section>
            <h2 className="mb-5 text-xl font-bold">
              {answerCount}{" "}
              {answerCount === 1 ? "Answer" : "Answers"}
            </h2>

            {answerCount > 0 ? (
              <div className="flex flex-col gap-5">
                {sorted.map((answer) => (
                  <AnswerCard key={answer.id} {...answer} />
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

          {/* Similar Questions at bottom */}
          {similarQuestions.length > 0 && (
            <section>
              <h2 className="mb-4 text-xl font-bold">Similar Questions</h2>
              <SimilarQuestions questions={similarQuestions} />
            </section>
          )}
        </div>
      </div>
    </div>
  )
}
