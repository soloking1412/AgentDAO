import "dotenv/config";

function req(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env ${name}`);
  return v;
}

export function getPrivateKey(): string {
  return req("PRIVATE_KEY");
}

export function getRpcUrl(): string {
  return process.env.ZG_RPC_URL ?? "https://evmrpc-testnet.0g.ai";
}

export function getChainId(): number {
  return Number(process.env.ZG_CHAIN_ID ?? "16602");
}

export function getStorageIndexer(): string {
  return process.env.ZG_STORAGE_INDEXER ?? "https://indexer-storage-testnet-turbo.0g.ai";
}

export function getComputeUrl(): string {
  return (
    process.env.ZG_COMPUTE_URL ??
    "https://router-api.0g.ai"
  );
}

export function getComputeKey(): string | undefined {
  return process.env.ZG_COMPUTE_KEY;
}

export function getAgentDaoAddress(): string {
  return process.env.AGENTDAO_ADDRESS ?? "";
}

export function getTreasuryToken(): string | undefined {
  return process.env.TREASURY_TOKEN;
}

export function getTargetToken(): string | undefined {
  return process.env.TARGET_TOKEN;
}

export function getSwapAmount(): bigint | undefined {
  const a = process.env.SWAP_AMOUNT;
  if (!a) return undefined;
  return BigInt(a);
}
