import "dotenv/config";
import { runInference } from "../shared/compute.js";

const prompt = process.argv.slice(2).join(" ") || "Reply with exactly: ok";

async function main() {
  console.info("ZG_COMPUTE_URL:", process.env.ZG_COMPUTE_URL ?? "(default)");
  console.info("Testing chat completions…");
  const text = await runInference(prompt);
  console.info("--- response ---");
  console.info(text);
}

main().catch((e) => {
  if (e instanceof Error && e.message === "fetch failed" && e.cause) {
    console.error("fetch failed:", e.cause);
  } else {
    console.error(e instanceof Error ? e.message : e);
  }
  console.error(
    "\nTip: ZG_COMPUTE_URL should be the Router host without /v1, e.g. https://router-api.0g.ai",
  );
  process.exitCode = 1;
});
