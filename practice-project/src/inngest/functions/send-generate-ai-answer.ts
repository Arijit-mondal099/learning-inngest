import { prisma } from "@/lib/db/prisma";
import { inngest } from "../client";
import { sendAsnwerNotification } from "./send-answer-notification";

interface EventData {
  questionId: string;
  title: string;
  body: string;
  images?: Array<string>;
  authorId: string;
}

async function groqChatCompletion(messages: { role: string; content: string }[]) {
  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages,
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Groq API error (${response.status}): ${text}`);
  }

  return response.json() as Promise<{ choices: { message: { content: string } }[] }>;
}

export const generateAIAnswer = inngest.createFunction(
  {
    id: "generate-ai-answer",
    name: "Build and send AI generate question answer",
    triggers: { event: "question.created" },
    concurrency: { limit: 10 },
  },
  async ({ event, step }) => {
    const { questionId, title, body, images, authorId } =
      event.data as EventData;

    // Step 1: AI Tag Generation
    const tags = await step.run("generate-tags", async () => {
      const result = await groqChatCompletion([
        {
          role: "system",
          content: `You are a tag generator for a Q&A platform. Analyze the question title and body, then return ONLY a raw JSON array of 3-5 relevant tags (lowercase, hyphenated). No markdown, no code fences, no explanation. Focus on: programming languages, frameworks, technologies, concepts. Example: ["react", "javascript", "hooks"]`,
        },
        {
          role: "user",
          content: `Question Title: ${title}\n\nQuestion Body: ${body}`,
        },
      ]);
      return result;
    });

    let generatedTags: string[] = [];
    try {
      const content = tags.choices[0].message.content || "[]";
      const parsed: string[] = JSON.parse(content);
      if (Array.isArray(parsed)) {
        generatedTags = parsed.map((tag) => String(tag).toLowerCase());
      }
    } catch (error) {
      console.error(
        "Failed to parse tags:",
        error,
        "Content:",
        tags.choices[0].message.content,
      );
    }

    // Step 2: AI Answer Generation
    const AIGenerateAnswer = await step.run("generate-ai-answer", async () => {
      const userContent = images && images.length > 0
        ? `${title}\n\n${body}\n\n[Images attached: ${images.join(", ")}]`
        : `${title}\n\n${body}`;

      const result = await groqChatCompletion([
        {
          role: "system",
          content: `You are an expert programming assistant on a Q&A platform similar to Stack Overflow. Provide accurate, helpful, and well-structured answers. Include:
- Clear explanation
- Code examples with proper formatting
- Best practices
- Potential pitfalls to avoid
${images && images.length > 0 ? "- Analyze any provided images and reference them in your answer" : ""}
Format your answer in Markdown.`,
        },
        {
          role: "user",
          content: userContent,
        },
      ]);
      return result;
    });

    const aiAnswerContent = AIGenerateAnswer.choices[0].message.content;

    // Step 3: Save to Database
    await step.run("save-to-db", async () => {
      for (const name of generatedTags) {
        const slug = name.toLowerCase().replace(/\s+/g, "-");
        const tag = await prisma.tag.upsert({
          where: { slug },
          update: { usageCount: { increment: 1 } },
          create: { name, slug, description: "" },
        });
        await prisma.questionTag.create({
          data: { questionId, tagId: tag.id },
        });
      }

      await prisma.answer.create({
        data: {
          content: aiAnswerContent!,
          authorId,
          questionId,
          isAiGenerated: true,
        },
      });

      await prisma.question.update({
        where: { id: questionId },
        data: { aiAnswerGenerated: true },
      });
    });

    // Step 4: Notify User
    await step.invoke("send-notification", {
      function: sendAsnwerNotification,
      data: {
        questionId,
        userId: authorId,
        answerType: "ai",
      },
    });
  },
);
