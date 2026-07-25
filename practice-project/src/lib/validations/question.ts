import { z } from "zod";

export const questionSchema = z.object({
  title: z
    .string()
    .min(10, "Title must be at least 10 characters")
    .max(200, "Title must be under 200 characters"),
  body: z
    .string()
    .min(30, "Body must be at least 30 characters")
    .max(50000, "Body must be under 50,000 characters"),
  tags: z
    .array(z.string().min(1))
    .max(5, "Maximum 5 tags allowed"),
  images: z.array(z.string()),
});

export type QuestionFormData = z.infer<typeof questionSchema>;
