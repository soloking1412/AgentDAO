import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { config } from "dotenv";
import { join } from "node:path";
import { repoRoot } from "@/lib/repo";
import { pushActivity, rateAllowRun } from "@/lib/feed";

const execFileAsync = promisify(execFile);

export async function POST(req: Request) {
  const root = repoRoot();
  config({ path: join(root, ".env") });

  if (!rateAllowRun()) {
    return Response.json({ error: "rate_limited" }, { status: 429 });
  }

  let goal = "Grow the treasury by 20% this month";
  try {
    const body = (await req.json()) as { goal?: string };
    if (typeof body.goal === "string" && body.goal.trim()) goal = body.goal.trim().slice(0, 2000);
  } catch {
    /* default goal */
  }

  pushActivity(`run requested: ${goal}`);

  try {
    await execFileAsync("pnpm", ["exec", "tsx", "index.ts", goal], {
      cwd: root,
      env: { ...process.env },
      timeout: 240_000,
      maxBuffer: 20 * 1024 * 1024,
    });
    pushActivity("pipeline finished");
    return Response.json({ ok: true });
  } catch (e) {
    const err = e as Error & { stderr?: string };
    pushActivity(`pipeline error: ${err.message}`);
    return Response.json({ ok: false, error: err.message, stderr: err.stderr }, { status: 500 });
  }
}
