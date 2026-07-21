import "dotenv/config";
import express, { type Application } from "express";
import { serve } from "inngest/express";
import { inngest } from "./inngest/client";
import { hello, summary } from "./inngest/functions";

const app: Application = express();
const port = process.env.PORT || 4000;

app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));

app.use((req, _res, next) => {
  console.log(`${req.method} ${req.url}`);
  console.log(req.body);
  next();
});

// Set up the Inngest http endpoint
app.use(
  "/api/inngest",
  serve({
    client: inngest,
    functions: [hello, summary],
  }),
);

app.get("/health", (_req, res) => {
  res.json({
    status: "healthy",
    message: "Express + Inngest server running",
    endpoints: {
      inngest: "/api/inngest",
      test: "/test",
      testmulti: "/test-multi",
    },
  });
});

// endpoint to trigger hello function
app.post("/test", async (req, res) => {
  const { name } = req.body as { name: string };

  const data = await inngest.send({
    name: "test/hello.name",
    data: {
      name,
    },
  });

  return res.status(200).json({
    success: true,
    data,
  });
});

app.post("/test-multi", async (req, res) => {
  const { id } = req.body as { id: string };

  const data = await inngest.send({
    name: "test/summary.user",
    data: { id },
  });

  return res.status(200).json({
    success: true,
    data,
  });
});

app.listen(port, () => {
  console.log("\n" + "=".repeat(60));
  console.log("🚀 Express + Inngest Server Started");
  console.log("=".repeat(60));
  console.log(`✅ Server: http://localhost:${port}`);
  console.log(`📡 Inngest endpoint: http://localhost:${port}/api/inngest`);
  console.log(`🎛️  Inngest Dev UI: http://localhost:8288`);
  console.log("=".repeat(60));
  console.log("\n");
});
