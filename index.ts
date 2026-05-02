import { runDemoPipeline } from "./agents/pipeline.js";

const goal =
  process.argv.slice(2).join(" ").trim() || "Grow the treasury by 20% this month";

await runDemoPipeline(goal);
console.info("AgentDAO cycle complete");
