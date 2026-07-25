import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "../db/prisma";
import { env } from "../env";
import { nextCookies } from "better-auth/next-js";
import { inngest } from "@/inngest/client";

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  trustedOrigins: env.ALLOWED_ORIGINS,
  plugins: [nextCookies()],
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    github: {
      clientId: env.GITHUB_CLIENT_ID,
      clientSecret: env.GITHUB_CLIENT_SECRET,
    },
    google: {
      clientId: env.GOOGLE_CLIENT_ID,
      clientSecret: env.GOOGLE_CLIENT_SECRET,
    },
  },
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          await inngest.send({
            name: "user/auth.signup",
            data: { email: user.email, name: user.name },
          });
        },
      },
    },
    session: {
      create: {
        after: async (session) => {
          const user = await prisma.user.findUnique({
            where: { id: session.userId },
          });
          if (user) {
            await inngest.send({
              name: "user/auth.signin",
              data: { email: user.email, name: user.name },
            });
          }
        },
      },
    },
  },
});
