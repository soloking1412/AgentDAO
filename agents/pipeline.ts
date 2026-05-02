import { makeCtx } from "./context.js";
import { DirectBus } from "./bus.js";
import { runProposer } from "./proposer.js";
import { runResearcher } from "./researcher.js";
import { runDevil } from "./devil.js";
import { runTreasurer } from "./treasurer.js";

export async function runDemoPipeline(goal: string, privateKey?: string) {
  const ctx = makeCtx(privateKey);
  const bus = new DirectBus();

  await runProposer(ctx, goal, bus);
  await runResearcher(ctx, bus);
  await runDevil(ctx, bus);
  await runTreasurer(ctx, bus);

  return { ctx, bus };
}
