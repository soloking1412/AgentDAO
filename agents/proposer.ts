import { createProposal } from "../shared/contract.js";
import { runInferenceJson } from "../shared/compute.js";
import { uploadJson } from "../shared/storage.js";
import type { Strategy } from "../shared/messages.js";
import type { AgentCtx } from "./context.js";
import type { DirectBus } from "./bus.js";
import { axlSend, encodeAxlJson } from "../shared/axl.js";

export async function runProposer(
  ctx: AgentCtx,
  goal: string,
  bus: DirectBus,
  axl?: { port: number; researcher?: string; devil?: string },
): Promise<{ proposalId: bigint; storageKey: string; strategies: Strategy[] }> {
  const strategies = await runInferenceJson<Strategy[]>(
    `You are a DAO strategist. Given goal: ${JSON.stringify(goal)}, propose exactly 3 concrete strategies. JSON array only; items have fields id, title, description, expectedOutcome. Use ids "1","2","3".`,
  );

  const storageKey = await uploadJson("proposals", strategies);
  const { proposalId } = await createProposal(ctx.walletClient, ctx.dao, storageKey);

  const msg = {
    type: "NEW_PROPOSALS" as const,
    proposalId: proposalId.toString(),
    storageKey,
  };

  bus.push(msg);

  if (axl?.researcher) await axlSend(axl.port, axl.researcher, encodeAxlJson(msg));
  if (axl?.devil) await axlSend(axl.port, axl.devil, encodeAxlJson(msg));

  return { proposalId, storageKey, strategies };
}
