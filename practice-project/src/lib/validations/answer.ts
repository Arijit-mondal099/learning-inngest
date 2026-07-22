import { z } from "zod"

export const answerSchema = z.object({
  content: z
    .string()
    .min(10, "Answer must be at least 10 characters")
    .max(50000, "Answer must be under 50,000 characters"),
})

export type AnswerFormData = z.infer<typeof answerSchema>
