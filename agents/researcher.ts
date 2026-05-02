import { readState } from "../shared/storage.js";
import { runInferenceJson } from "../shared/compute.js";
import { uploadJson } from "../shared/storage.js";
import type { ResearchRow, Strategy } from "../shared/messages.js";
import type { AgentCtx } from "./context.js";
import type { DirectBus } from "./bus.js";
import { axlSend, encodeAxlJson } from "../shared/axl.js";

export async function runResearcher(
  ctx: AgentCtx,
  bus: DirectBus,
  axl?: { port: number; devilPeer?: string },
): Promise<void> {
  const msg = bus.find((m) => m.type === "NEW_PROPOSALS");
  if (!msg || msg.type !== "NEW_PROPOSALS") return;

  const env = await readState(msg.storageKey);
  const strategies = env.value as Strategy[];

  const researchResults = await Promise.all(
    strategies.map(async (s) =>
      runInferenceJson<ResearchRow>(
        `Analyze DAO strategy for feasibility: ${JSON.stringify(s)}. Return JSON { strategyId, confidenceScore, risks, verdict }.`,
      ),
    ),
  );

  const researchKey = await uploadJson(`research_${msg.proposalId}`, researchResults);
  const out = {
    type: "RESEARCH_DONE" as const,
    proposalId: msg.proposalId,
    researchKey,
  };

  bus.push(out);
  if (axl?.devilPeer) await axlSend(axl.port, axl.devilPeer, encodeAxlJson(out));
}
