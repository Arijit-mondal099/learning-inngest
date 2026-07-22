"use client"

import { useCallback, useRef } from "react"
import { Paperclip, Send } from "lucide-react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

import { dummyAnswers } from "@/lib/dummy-answers"
import { answerSchema, type AnswerFormData } from "@/lib/validations/answer"
import type { authClient } from "@/lib/auth/auth-client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import { Badge } from "@/components/ui/badge"

type SessionUser = NonNullable<
  NonNullable<ReturnType<typeof authClient.useSession>["data"]>["user"]
>

interface AnswerFormProps {
  questionId: string
  user: SessionUser
}

let _ansId = 0

export function AnswerForm({ questionId, user }: AnswerFormProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isValid, isSubmitting },
  } = useForm<AnswerFormData>({
    resolver: zodResolver(answerSchema),
    mode: "onChange",
    defaultValues: { content: "" },
  })

  const onSubmit = useCallback((data: AnswerFormData) => {
    const newAnswer = {
      id: `a${++_ansId}`,
      content: data.content,
      authorData: { name: user.name ?? "Anonymous", image: null },
      isAiGenerated: false,
      isAccepted: false,
      votes: 0,
      createdAt: "just now",
    }

    const existing = dummyAnswers[questionId]
    dummyAnswers[questionId] = existing
      ? [...existing, newAnswer]
      : [newAnswer]

    reset()
  }, [questionId, user, reset])

  return (
    <Card className="overflow-hidden shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold">Your Answer</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="mb-3 flex items-center gap-1.5 border-b border-border pb-3">
            <Badge variant="ghost" className="cursor-pointer rounded-md px-2 py-1 text-xs font-normal">
              Bold
            </Badge>
            <Badge variant="ghost" className="cursor-pointer rounded-md px-2 py-1 text-xs font-normal">
              Italic
            </Badge>
            <Badge variant="ghost" className="cursor-pointer rounded-md px-2 py-1 text-xs font-normal">
              Link
            </Badge>
            <Badge variant="ghost" className="cursor-pointer rounded-md px-2 py-1 text-xs font-normal">
              Code
            </Badge>
            <Badge variant="ghost" className="cursor-pointer rounded-md px-2 py-1 text-xs font-normal">
              Image
            </Badge>
          </div>

          <Field>
            <textarea
              aria-label="Answer content"
              placeholder="Write your answer using Markdown..."
              aria-invalid={!!errors.content}
              {...register("content")}
              className="min-h-[200px] w-full resize-y rounded-lg border border-input bg-background p-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive"
            />
            <FieldError errors={[{ message: errors.content?.message }]} />
          </Field>

          <div className="mt-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FieldLabel
                htmlFor="answer-attachment"
                className="flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <Paperclip className="size-3.5" />
                Attach files
              </FieldLabel>
              <input
                id="answer-attachment"
                ref={fileInputRef}
                type="file"
                className="sr-only"
                multiple
              />
              <span className="text-xs text-muted-foreground">
                Supports: images, code files
              </span>
            </div>
            <Button type="submit" className="gap-1.5" disabled={!isValid || isSubmitting}>
              <Send className="size-3.5" />
              Post Answer
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
