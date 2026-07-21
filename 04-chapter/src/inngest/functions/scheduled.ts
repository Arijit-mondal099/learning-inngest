import { inngest } from "../client";

export const dailySalesReport = inngest.createFunction(
  {
    id: "daily-sales-report",
    name: "Daily sales report",
    triggers: { cron: "* * * * *" },
  },
  async ({ step }) => {
    console.log("Daily report sent");
  },
);

export const abandonedCartRecovery = inngest.createFunction(    
  {
    id: "abandoned-cart-report",
    name: "abandoned cart report",
    triggers: { cron: "* * * * *" },
  },
  async ({ step }) => {
    console.log("Report sent");
  },
);
