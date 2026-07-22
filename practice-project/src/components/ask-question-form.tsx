"use client"

import { useRef, KeyboardEvent } from "react"
import { useRouter } from "next/navigation"
import { X, Paperclip, Send } from "lucide-react"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

import { dummyQuestions, tagCatalog } from "@/lib/dummy-questions"
import { questionSchema, type QuestionFormData } from "@/lib/validations/question"
import type { authClient } from "@/lib/auth/auth-client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import { Separator } from "@/components/ui/separator"

type SessionUser = NonNullable<
  NonNullable<ReturnType<typeof authClient.useSession>["data"]>["user"]
>

interface AskQuestionFormProps {
  user: SessionUser
}

let _qId = 0
let _tId = 0

export function AskQuestionForm({ user }: AskQuestionFormProps) {
  const router = useRouter()
  const tagInputRef = useRef<HTMLInputElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors, isValid },
  } = useForm<QuestionFormData>({
    resolver: zodResolver(questionSchema),
    mode: "onChange",
    defaultValues: { title: "", body: "", tags: [] },
  })

  const tags = useWatch({ control, name: "tags" }) ?? []

  function handleTagAdd(value: string) {
    const trimmed = value.trim().toLowerCase()
    if (trimmed && !tags.includes(trimmed) && tags.length < 5) {
      setValue("tags", [...tags, trimmed], { shouldValidate: true })
    }
    if (tagInputRef.current) tagInputRef.current.value = ""
  }

  function handleTagKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault()
      handleTagAdd((e.target as HTMLInputElement).value)
    }
  }

  function removeTag(tag: string) {
    setValue(
      "tags",
      tags.filter((t) => t !== tag),
      { shouldValidate: true },
    )
  }

  function onSubmit(data: QuestionFormData) {
    const newId = `q${++_qId}`
    const seq = _tId
    const tagsData = data.tags.map((name) => {
      const existing = tagCatalog.find((t) => t.name === name)
      return existing ?? { id: `t${++_tId}-${seq}`, name, slug: name }
    })

    const newQuestion = {
      id: newId,
      title: data.title,
      description: data.body.slice(0, 150) + (data.body.length > 150 ? "..." : ""),
      body: data.body,
      tags: data.tags,
      tagsData,
      votes: 0,
      views: 0,
      isAiAnswered: false,
      author: user.name ?? "Anonymous",
      authorData: { name: user.name ?? "Anonymous", image: null },
      askedAt: "just now",
    }

    dummyQuestions.unshift(newQuestion)
    router.push(`/questions/${newId}`)
  }

  return (
    <Card className="shadow-sm">
      <CardHeader>
        <CardTitle className="text-2xl font-bold">Ask a Question</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <Field>
            <FieldLabel htmlFor="title">Title</FieldLabel>
            <FieldDescription>
              Be specific and imagine you&apos;re asking a question to another person.
            </FieldDescription>
            <Input
              id="title"
              type="text"
              placeholder="e.g. How to handle async errors in React?"
              aria-invalid={!!errors.title}
              {...register("title")}
              className="h-10 text-base"
            />
            <FieldError errors={[{ message: errors.title?.message }]} />
          </Field>

          <Field>
            <FieldLabel htmlFor="body">Body</FieldLabel>
            <FieldDescription>
              Include all the information someone would need to answer your question.{" "}
              <span className="font-medium">Markdown</span> is supported.
            </FieldDescription>
            <textarea
              id="body"
              placeholder="Describe your question in detail. What have you tried? What are you expecting?"
              aria-invalid={!!errors.body}
              {...register("body")}
              className="min-h-[280px] w-full resize-y rounded-lg border border-input bg-background p-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive"
            />
            <FieldError errors={[{ message: errors.body?.message }]} />
          </Field>

          <Field>
            <FieldLabel htmlFor="tags-input">Tags</FieldLabel>
            <FieldDescription>
              Add up to 5 tags to describe what your question is about. Press Enter or comma to add.
            </FieldDescription>
            <div className="flex flex-wrap items-center gap-2 rounded-lg border border-input bg-background px-3 py-2 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50">
              {tags.map((tag) => (
                <Badge
                  key={tag}
                  variant="outline"
                  className="gap-1 rounded-full pr-1"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => removeTag(tag)}
                    className="ml-0.5 rounded-full p-0.5 transition-colors hover:bg-muted"
                    aria-label={`Remove tag ${tag}`}
                  >
                    <X className="size-3" />
                  </button>
                </Badge>
              ))}
              <input
                ref={tagInputRef}
                id="tags-input"
                type="text"
                placeholder={tags.length === 0 ? "e.g. react, typescript, next.js" : ""}
                onKeyDown={handleTagKeyDown}
                className="min-w-[120px] flex-1 border-none bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
            </div>
            <FieldError errors={[{ message: errors.tags?.message }]} />
          </Field>

          <Field>
            <FieldLabel>Images</FieldLabel>
            <FieldDescription>
              Add screenshots or code snippets to help explain your question.
            </FieldDescription>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*"
              className="hidden"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              className="gap-1.5"
            >
              <Paperclip className="size-3.5" />
              Attach files
            </Button>
          </Field>

          <Separator />

          <div className="flex items-center justify-end gap-3">
            <Button variant="ghost" type="button" onClick={() => router.push("/")}>
              Cancel
            </Button>
            <Button type="submit" className="gap-1.5" disabled={!isValid}>
              <Send className="size-3.5" />
              Post Your Question
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
