"use client"

import { useRef, useState, KeyboardEvent } from "react"
import { useRouter } from "next/navigation"
import { X, Paperclip, Send, Loader2 } from "lucide-react"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

import { questionSchema, type QuestionFormData } from "@/lib/validations/question"
import { useCreateQuestion } from "@/lib/mutations/questions"
import { useUploadImage } from "@/lib/mutations/images"
import type { authClient } from "@/lib/auth/auth-client"
import type { UploadedImage } from "@/lib/queries/images"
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
import Image from "next/image"

type SessionUser = NonNullable<
  NonNullable<ReturnType<typeof authClient.useSession>["data"]>["user"]
>

interface AskQuestionFormProps {
  user: SessionUser
}

export function AskQuestionForm({ user }: AskQuestionFormProps) {
  const router = useRouter()
  const tagInputRef = useRef<HTMLInputElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [imageFiles, setImageFiles] = useState<
    { file: File; preview: string; status: "pending" | "uploading" | "done"; url?: string }[]
  >([])

  const createQuestion = useCreateQuestion()
  const uploadImage = useUploadImage()

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors, isValid },
  } = useForm<QuestionFormData>({
    resolver: zodResolver(questionSchema),
    mode: "onChange",
    defaultValues: { title: "", body: "", tags: [], images: [] },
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

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? [])
    const newFiles = files.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
      status: "pending" as const,
    }))
    setImageFiles((prev) => [...prev, ...newFiles])
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  function removeFile(index: number) {
    setImageFiles((prev) => {
      const item = prev[index]
      if (item) URL.revokeObjectURL(item.preview)
      return prev.filter((_, i) => i !== index)
    })
  }

  async function uploadAllImages(): Promise<string[]> {
    const urls: string[] = []
    for (const item of imageFiles) {
      if (item.url) {
        urls.push(item.url)
        continue
      }
      setImageFiles((prev) =>
        prev.map((f, i) =>
          f.file === item.file ? { ...f, status: "uploading" as const } : f,
        ),
      )
      try {
        const result = await uploadImage.mutateAsync(item.file)
        urls.push(result.url)
        setImageFiles((prev) =>
          prev.map((f, i) =>
            f.file === item.file ? { ...f, status: "done" as const, url: result.url } : f,
          ),
        )
      } catch {
        setImageFiles((prev) =>
          prev.map((f, i) =>
            f.file === item.file ? { ...f, status: "pending" as const } : f,
          ),
        )
        throw new Error(`Failed to upload ${item.file.name}`)
      }
    }
    return urls
  }

  async function onSubmit(data: QuestionFormData) {
    const imageUrls = await uploadAllImages()
    createQuestion.mutate(
      { ...data, images: imageUrls },
      {
        onSuccess: () => {
          imageFiles.forEach((f) => URL.revokeObjectURL(f.preview))
        },
      },
    )
  }

  const isSubmitting = createQuestion.isPending || imageFiles.some((f) => f.status === "uploading")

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
            {imageFiles.length > 0 && (
              <div className="mb-3 flex flex-wrap gap-2">
                {imageFiles.map((item, i) => (
                  <div key={i} className="group relative size-20 overflow-hidden rounded-lg border border-border">
                    <Image
                      src={item.preview}
                      alt={`Upload ${i + 1}`}
                      className="size-full object-cover"
                      width={100}
                      height={100}
                    />
                    {item.status === "uploading" && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                        <Loader2 className="size-5 animate-spin text-white" />
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => removeFile(i)}
                      disabled={item.status === "uploading"}
                      className="absolute top-0.5 right-0.5 hidden rounded-full bg-black/60 p-0.5 text-white group-hover:block disabled:hidden"
                      aria-label="Remove image"
                    >
                      <X className="size-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              disabled={isSubmitting}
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
            <Button type="submit" className="gap-1.5" disabled={!isValid || isSubmitting}>
              {isSubmitting ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Send className="size-3.5" />
              )}
              {isSubmitting ? "Posting..." : "Post Your Question"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
