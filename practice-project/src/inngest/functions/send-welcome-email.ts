import { resend } from "@/lib/services/email";
import { inngest } from "../client";

export const sendWelcomeEmailSignUp = inngest.createFunction(
  {
    id: "send-welcome-signup-email",
    name: "Send Welcome Email to New Users",
    triggers: { event: "user/auth.signup" },
    concurrency: { limit: 10 },  // Max 10 concurrent AI calls
  },
  async ({ event, step }) => {
    const { email, name } = event.data;

    await step.run("send-welcome-email", async () => {
      const { data, error } = await resend.emails.send({
        from: "Acme <onboarding@resend.dev>",
        to: email,
        subject: `Welcome to ASK, ${name}!`,
        html: `
            <h1>Welcome to ASK!</h1>
            <p>Hi ${name},</p>
            <p>Thanks for joining our community! Here's how to get started:</p>
            <ul>
                <li>Ask your first question and get instant AI-powered answers</li>
                <li>Browse questions from other developers</li>
                <li>Build your reputation by providing helpful answers</li>
            </ul>
            <p>Happy coding!</p>
        `,
      });

      if (error) {
        throw new Error(`Failed to send welcome email: ${error.message}`);
      }

      return data;
    });

    return { emailSent: true, recipient: email };
  },
);

export const sendWelcomeEmailSignIn = inngest.createFunction(
  {
    id: "send-welcome-signin-email",
    name: "Send Welcome Email to Returning Users",
    triggers: { event: "user/auth.signin" },
    concurrency: { limit: 10 },  // Max 10 concurrent AI calls
  },
  async ({ event, step }) => {
    const { email, name } = event.data;

    await step.run("send-welcome-email", async () => {
      const { data, error } = await resend.emails.send({
        from: "Acme <onboarding@resend.dev>",
        to: email,
        subject: `Welcome back to ASK, ${name}!`,
        html: `
            <h1>Welcome back to ASK!</h1>
            <p>Hi ${name},</p>
            <p>Great to see you again! Here's what's been happening:</p>
            <ul>
                <li>New questions are waiting for your expertise</li>
                <li>Check your recent discussions for updates</li>
                <li>See what the community is talking about now</li>
            </ul>
            <p>Happy coding!</p>
        `,
      });

      if (error) {
        throw new Error(`Failed to send welcome email: ${error.message}`);
      }

      return data;
    });

    return { emailSent: true, recipient: email };
  },
);
