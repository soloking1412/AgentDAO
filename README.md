# AgentDAO

Multi-agent DAO pipeline on **0G Chain**: four agents coordinate over **Gensyn AXL**, share state via **0G Storage**, reason with **0G Compute**, vote on-chain, and execute via **KeeperHub** (with **direct** wallet fallback) plus optional **Uniswap** routing.

## Architecture

See [docs/architecture.md](docs/architecture.md) for the diagram.

Quick path: `pnpm agentdao run -- "your goal"` or `./scripts/demo-local.sh "your goal"` after deploy + register-agent + keys for 0G Storage / Compute.

## Network (0G Galileo Testnet)

| Parameter | Value |
|-----------|--------|
| Network name | 0G-Galileo-Testnet |
| Chain ID | `16602` |
| Token | `0G` |
| RPC (default) | `https://evmrpc-testnet.0g.ai` |
| Block explorer | [chainscan-galileo.0g.ai](https://chainscan-galileo.0g.ai) |
| Faucet | [faucet.0g.ai](https://faucet.0g.ai) |

Fund the address for `PRIVATE_KEY` via the faucet before `deploy` / Storage uploads.

## Prerequisites

- Node.js 20+
- [pnpm](https://pnpm.io/) 9+
- Funded wallet on **Galileo** testnet (`PRIVATE_KEY`)
- Optional: four local [AXL](https://github.com/gensyn-ai/axl) `node` processes for P2P messaging

## Setup

```bash
pnpm install
cp .env.example .env
pnpm compile
pnpm deploy
pnpm register-agent
```

`register-agent` registers `AGENT_ADDR` or the deployer wallet so `createProposal` / `vote` succeed.

Single-wallet demos: set `DEVIL_CAST_VOTE=0` so only the treasurer casts an on-chain vote (otherwise the second vote from the same address reverts).

Each agent process normally uses its own `PRIVATE_KEY`; point `AGENTDAO_ADDRESS` at the deployment when not using `deployments/0g-testnet.json`.

When running against **Hardhat** (`pnpm exec hardhat node` + deploy `--network localhost`), set `ZG_CHAIN_ID=31337` and match `ZG_RPC_URL` to your node.

## Scripts

| Command | Description |
|--------|-------------|
| `pnpm agentdao run -- "goal"` | Sequential demo pipeline (direct calls; no AXL required) |
| `pnpm agent:proposer` | Long-lived proposer (AXL + env peer IDs) |
| `pnpm agent:researcher` | Researcher daemon |
| `pnpm agent:devil` | Devil advocate daemon |
| `pnpm agent:treasurer` | Treasurer daemon |
| `pnpm dev` | Next.js dashboard |

## AXL (local)

Build the `node` binary from the [axl repo](https://github.com/gensyn-ai/axl). Example configs live in `docs/axl/`. Exchange peer public keys (`GET /topology`) and set `PROPOSER_PEER_ID`, `RESEARCHER_PEER_ID`, etc., in `.env`.

## Environment

See [.env.example](.env.example).

## License

MIT
