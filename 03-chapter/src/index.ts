import "dotenv/config";
import express, { type Application } from "express";
import { serve } from "inngest/express";
import { inngest } from "./inngest/client";
import {
  setupUserPreferences,
  trackSignupAnalytics,
  wellcomeEmail,
} from "./inngest/functions/user-auth";

const app: Application = express();
const port = process.env.PORT || 4000;

interface User {
  id: string;
  email: string;
  name: string;
  password: string;
  plan: "free" | "pro" | "enterprise";
  createdAt: string;
}

const users: User[] = [];

app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));

// Set up the Inngest http endpoint
app.use(
  "/api/inngest",
  serve({
    client: inngest,
    functions: [setupUserPreferences, trackSignupAnalytics, wellcomeEmail],
  }),
);

// health
app.get("/", (req, res) => {
  res.json({
    status: "healthy",
    message: "User Signup System with Inngest",
    endpoints: {
      signup: "POST /api/signup",
      users: "GET /api/users",
      inngest: "/api/inngest",
    },
    stats: {
      totalUsers: users.length,
      usersByPlan: {
        free: users.filter((u) => u.plan === "free").length,
        pro: users.filter((u) => u.plan === "pro").length,
        enterprise: users.filter((u) => u.plan === "enterprise").length,
      },
    },
  });
});

// Signup api
app.post("/api/signup", async (req, res) => {
  try {
    const { email, name, password, plan = "free" } = req.body;

    if (!email || !name || !password) {
      return res.status(400).json({
        error: "Missing required fields",
        required: ["email", "name", "password"],
      });
    }

    if (!["free", "pro", "enterprise"].includes(plan)) {
      return res.status(400).json({
        error: "Invalid plan",
        validPlans: ["free", "pro", "enterprise"],
      });
    }

    const existingUser = users.find((u) => u.email === email);
    if (existingUser) {
      return res.status(409).json({
        error: "User already exists",
        userId: existingUser.id,
      });
    }

    const newUser: User = {
      id: `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      email,
      name,
      password: "***", // In real app: hash with bcrypt!
      plan,
      createdAt: new Date().toISOString(),
    };

    users.push(newUser);

    // KEY MOMENT: Send event to Inngest
    // This ONE event will trigger THREE (there could be many more) functions in parallel!
    const { ids } = await inngest.send({
      name: "user/signup.completed",
      data: {
        userId: newUser.id,
        email: newUser.email,
        name: newUser.name,
        plan: newUser.plan,
        signupDate: newUser.createdAt,
      },
    });

    // Return response immediately (don't wait for background jobs)
    res.status(201).json({
      success: true,
      message:
        "User created successfully! Welcome email and setup are being processed.",
      user: {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        plan: newUser.plan,
        createdAt: newUser.createdAt,
      },
      eventId: ids[0]
    });
  } catch (error) {
    console.error("Signup error:", error);
    res.status(500).json({
      error: "Failed to create user",
      details: error instanceof Error ? error.message : "Unknown error",
    });
  }
});

app.get("/api/users", async (_req, res) => {
  return res.status(200).json(users)
})

app.listen(port, () => {
  console.log("\n" + "=".repeat(60));
  console.log("Express + Inngest Server Started");
  console.log("=".repeat(60));
  console.log(`Server: http://localhost:${port}`);
  console.log(`Inngest endpoint: http://localhost:${port}/api/inngest`);
  console.log(`Inngest Dev UI: http://localhost:8288`);
  console.log("=".repeat(60));
  console.log("\n");
});
