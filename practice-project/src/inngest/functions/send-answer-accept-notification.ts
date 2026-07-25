import { prisma } from "@/lib/db/prisma";
import { inngest } from "../client";
import { resend } from "@/lib/services/email";

interface EventData {
  questionId: string;
  authorId: string;
  answerId: string;
}

export const sendAcceptEmailNotification = inngest.createFunction(
  {
    id: "send-accept-email-notification",
    name: "Send answer accept notification email to the user",
    triggers: { event: "answer.accepted" },
    concurrency: { limit: 10 },
  },
  async ({ event, step }) => {
    const { questionId, authorId, answerId } = event.data as EventData;

    // Step 1: Get question, answer, and user details
    const details = await step.run("get-details", async () => {
      const q = await prisma.question.findFirst({ where: { id: questionId } });
      const a = await prisma.answer.findFirst({ where: { id: answerId } });
      const u = await prisma.user.findFirst({ where: { id: authorId } });

      return { q, a, u };
    });

    if (!details.q || !details.u || !details.a) {
      return { success: false, reason: "Question, answer, or user not found" };
    }

    // Step 2: Send email notification
    const emailSent = await step.run("send-email", async () => {
      await resend.emails.send({
        from: "DevQuery Forum <notifications@resend.dev>",
        to: details.u!.email,
        subject: "Your Answer Was Accepted!",
        html: `
          <h2>Congratulations! Your Answer Was Accepted</h2>
          <p>Hi ${details.u!.name},</p>
          <p>Your answer to the question <strong>"${details.q!.title}"</strong> was marked as the accepted answer!</p>
          <p>You earned <strong>+15 reputation points</strong> for this achievement.</p>
          <p><a href="${process.env.NEXT_PUBLIC_AUTH_URL}/questions/${questionId}#answer-${answerId}">View Your Answer</a></p>
        `,
      });

      return true;
    });

    return { success: true, emailSent };
  },
);
