import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createPublicClient, defineChain, http, type Abi } from "viem";
import { repoRoot } from "./repo";

export function loadAgentDaoAbi(): Abi {
  const p = join(repoRoot(), "artifacts", "contracts", "AgentDAO.sol", "AgentDAO.json");
  const raw = readFileSync(p, "utf8");
  return JSON.parse(raw).abi as Abi;
}

export function loadDaoAddress(): `0x${string}` {
  const env = process.env.AGENTDAO_ADDRESS ?? process.env.NEXT_PUBLIC_AGENTDAO_ADDRESS;
  if (env) return env as `0x${string}`;
  const path = join(repoRoot(), "deployments", "0g-testnet.json");
  const raw = readFileSync(path, "utf8");
  const j = JSON.parse(raw) as { address: `0x${string}` };
  return j.address;
}

export function getDashboardPublicClient() {
  const rpc =
    process.env.ZG_RPC_URL ??
    process.env.NEXT_PUBLIC_ZG_RPC_URL ??
    "https://evmrpc-testnet.0g.ai";
  const chainId = Number(
    process.env.ZG_CHAIN_ID ?? process.env.NEXT_PUBLIC_ZG_CHAIN_ID ?? "16602",
  );
  const chain = defineChain({
    id: chainId,
    name: "ZG",
    nativeCurrency: { name: "0G", symbol: "0G", decimals: 18 },
    rpcUrls: { default: { http: [rpc] } },
  });
  return createPublicClient({ chain, transport: http(rpc) });
}
