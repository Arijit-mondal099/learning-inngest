import "dotenv/config";
import express from "express";
import { serve } from "inngest/express";
import { inngest } from "./inngest/client";
import { dailySalesReport, abandonedCartRecovery } from "./inngest/functions/scheduled";

const app = express();
const port = process.env.PORT ?? 4000;

app.use(express.json());
app.use(
  "/api/inngest",
  serve({
    client: inngest,
    functions: [dailySalesReport, abandonedCartRecovery],
  }),
);

app.listen(port, () => {
  console.log(`Express server listening on http://localhost:${port}`);
});
