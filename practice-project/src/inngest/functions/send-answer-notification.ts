import { prisma } from "@/lib/db/prisma";
import { inngest } from "../client";
import { resend } from "@/lib/services/email";

interface EventData {
  questionId: string;
  userId: string;
  answerType: string;
}

export const sendAsnwerNotification = inngest.createFunction(
  {
    id: "send-answer-anotification",
    name: "Send email to user, answer is created for question",
    concurrency: { limit: 10 },
    triggers: { event: "answer.created" },
  },
  async ({ event, step }) => {
    const { questionId, userId, answerType } = event.data as EventData;

    // Step 1: Get question and user details
    const details = await step.run("get-details", async () => {
      const q = await prisma.question.findFirst({
        where: {
          id: questionId,
        },
      });

      const u = await prisma.user.findFirst({
        where: { id: userId },
      });

      return { q, u };
    });

    if (!details.q || !details.u) {
      return { success: false, reason: "Question or user not found" };
    }

    // Step 2: Send email notification
    const emailSent = await step.run("send-email", async () => {
      await resend.emails.send({
        from: "Acme <onboarding@resend.dev>",
        to: details.u!.email,
        subject: `New ${answerType === "ai" ? "AI" : ""} Answer on Your Question!`,
        html: `
            <h2>New Answer on Your Question</h2>
            <p>Hi ${details.u!.name},</p>
            <p>Your question <strong>"${details.q!.title}"</strong> received a new ${answerType === "ai" ? "AI-generated" : ""} answer.</p>
            <p><a href="${process.env.NEXT_PUBLIC_AUTH_URL}/questions/${questionId}">View Answer</a></p>
        `,
      });

      return true;
    });

    return { success: true, emailSent };
  },
);
