import { readState } from "../shared/storage.js";
import { runInferenceJson } from "../shared/compute.js";
import { uploadJson } from "../shared/storage.js";
import type { DevilVerdict, ResearchRow, Strategy } from "../shared/messages.js";
import type { AgentCtx } from "./context.js";
import type { DirectBus } from "./bus.js";
import {
  readHasVoted,
  voteOnProposal,
  waitHash,
} from "../shared/contract.js";
import { resolveAgent } from "../shared/ens.js";
import { axlSend, encodeAxlJson } from "../shared/axl.js";

export async function runDevil(
  ctx: AgentCtx,
  bus: DirectBus,
  axl?: { port: number; treasurerPeer?: string },
): Promise<void> {
  const proposals = bus.find((m) => m.type === "NEW_PROPOSALS");
  const research = bus.find((m) => m.type === "RESEARCH_DONE");
  if (!proposals || proposals.type !== "NEW_PROPOSALS") return;
  if (!research || research.type !== "RESEARCH_DONE") return;
  if (proposals.proposalId !== research.proposalId) return;

  const pid = BigInt(proposals.proposalId);
  const proposalData = await readState(proposals.storageKey);
  const strategies = proposalData.value as Strategy[];

  const researchEnvelope = await readState(research.researchKey);
  const researchResults = researchEnvelope.value as ResearchRow[];

  const verdict = await runInferenceJson<DevilVerdict>(
    `Devil's advocate: strategies ${JSON.stringify(strategies)} research ${JSON.stringify(researchResults)}. Return JSON { rejectId, rejectReason, recommendId, recommendReason }`,
  );

  const verdictKey = await uploadJson(`verdict_${proposals.proposalId}`, verdict);

  const ensTreasurer = process.env.ENS_TREASURER_NAME ?? "treasurer.agentdao.eth";
  const resolved =
    process.env.TREASURER_ADDRESS_OVERRIDE ??
    (await resolveAgent(ensTreasurer)) ??
    undefined;
  if (resolved) console.info("[devil] treasurer ens ->", resolved);

  const voteReady = {
    type: "VOTE_READY" as const,
    proposalId: proposals.proposalId,
    verdictKey,
    winningStrategyId: verdict.recommendId,
    proposalsStorageKey: proposals.storageKey,
  };

  bus.push(voteReady);
  if (axl?.treasurerPeer) await axlSend(axl.port, axl.treasurerPeer, encodeAxlJson(voteReady));

  if (process.env.DEVIL_CAST_VOTE !== "0") {
    const voted = await readHasVoted(ctx.publicClient, ctx.dao, pid, ctx.account);
    if (!voted) {
      const txh = await voteOnProposal(ctx.walletClient, ctx.dao, pid, true);
      await waitHash(ctx.walletClient, txh);
    }
  }
}
