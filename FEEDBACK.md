# Uniswap — AgentDAO integration feedback

## Summary

AgentDAO routes treasury-aligned execution through a single **execution adapter** (`shared/run.ts`): prefer **KeeperHub** workflow execution when `KEEPERHUB_API_KEY` and `KEEPERHUB_WORKFLOW_ID` are configured; otherwise fall back to a **direct** on-chain heartbeat (0-value self-transfer) so demos stay live without partner infra.

Conditional **Uniswap** usage lives in `agents/treasurer.ts` and `shared/uniswap.ts`: when the winning strategy title mentions swap/stable semantics **and** `TREASURY_TOKEN`, `TARGET_TOKEN`, and `SWAP_AMOUNT` are set, the treasurer requests a quote via `UNISWAP_API` (default `https://api.uniswap.org/v2`), applies **50 bps** slippage with **BigInt** math (`applySlippageBps`), and forwards a structured payload through the same execution adapter.

## What worked

- Treating quotes and swaps as **data-only** steps decoupled from wallet UX keeps agent code portable across KeeperHub vs direct modes.
- Slippage and amounts as **bigint strings** in payloads avoids floating-point drift.

## Friction / gaps

- **Endpoint variance**: public quote hosts differ by environment; a single documented swap/quote OpenAPI for agent backends would reduce trial-and-error.
- **Chain attribution**: agents need an explicit supported-chain matrix for quotes vs settlement (0G testnet vs canonical Uniswap deployments).
- **Idempotent execution**: webhook-style callbacks when a routed swap settles would let agents close the audit loop without polling.

## Suggested improvements

- Publish a minimal **“agent swap intent”** schema (tokens, amount, slippageBps, deadline) validated by the Labs API.
- First-class **simulation** responses (gas + route) returned alongside quotes for treasurer risk checks.
