import { readState } from "../shared/storage.js";
import type { Strategy } from "../shared/messages.js";
import type { AgentCtx } from "./context.js";
import type { DirectBus } from "./bus.js";
import {
  markExecuted,
  readHasVoted,
  voteOnProposal,
  waitHash,
} from "../shared/contract.js";
import { appendLog } from "../shared/storage.js";
import { executePayload } from "../shared/run.js";
import { quoteExactIn, applySlippageBps } from "../shared/uniswap.js";
import { getSwapAmount, getTargetToken, getTreasuryToken } from "../shared/env.js";
import type { Address } from "viem";

export async function runTreasurer(ctx: AgentCtx, bus: DirectBus): Promise<void> {
  const msg = bus.find((m) => m.type === "VOTE_READY");
  if (!msg || msg.type !== "VOTE_READY") return;

  const pid = BigInt(msg.proposalId);
  const props = await readState(msg.proposalsStorageKey);
  const strategies = props.value as Strategy[];
  const winner = strategies.find((s) => s.id === msg.winningStrategyId);
  if (!winner) throw new Error("Winning strategy not found");

  const voted = await readHasVoted(ctx.publicClient, ctx.dao, pid, ctx.account);
  if (!voted) {
    const txv = await voteOnProposal(ctx.walletClient, ctx.dao, pid, true);
    await waitHash(ctx.walletClient, txv);
  }

  const executionPayload = {
    action: winner.title,
    description: winner.description,
    proposalId: msg.proposalId,
  };

  const execTx = await executePayload(ctx.walletClient, executionPayload);

  const title = winner.title.toLowerCase();
  const tokenIn = getTreasuryToken() as Address | undefined;
  const tokenOut = getTargetToken() as Address | undefined;
  const amount = getSwapAmount();

  if (
    (title.includes("swap") || title.includes("stable")) &&
    tokenIn &&
    tokenOut &&
    amount !== undefined
  ) {
    const q = await quoteExactIn({ tokenIn, tokenOut, amountIn: amount });
    if (q) {
      const minOut = applySlippageBps(q.amountOut, 50n);
      await executePayload(ctx.walletClient, {
        type: "uniswap_swap",
        tokenIn,
        tokenOut,
        amount: amount.toString(),
        minOut: minOut.toString(),
      });
    }
  }

  const exeHash = await markExecuted(ctx.walletClient, ctx.dao, pid, ctx.account);
  await waitHash(ctx.walletClient, exeHash);

  await appendLog({
    proposalId: msg.proposalId,
    winner: winner.title,
    keeperOrHeartbeatTx: execTx,
    markExecutedTx: exeHash,
    executedAt: Date.now(),
  });
}
