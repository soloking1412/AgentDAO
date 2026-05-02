import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { getAgentDaoAddress, getChainId } from "./env.js";

export type DeploymentRecord = {
  network: string;
  chainId: number;
  address: `0x${string}`;
  blockNumber: number;
  treasury: `0x${string}`;
  deployedAt?: string;
};

export function loadDeployment(path = join(process.cwd(), "deployments", "0g-testnet.json")): DeploymentRecord {
  const raw = readFileSync(path, "utf8");
  const j = JSON.parse(raw) as DeploymentRecord;
  if (!j.address) throw new Error("deployment missing address");
  return j;
}

export function resolveDeployment(path?: string): DeploymentRecord {
  const fromEnv = getAgentDaoAddress();
  const p = path ?? join(process.cwd(), "deployments", "0g-testnet.json");
  if (existsSync(p)) {
    const d = loadDeployment(p);
    return fromEnv ? { ...d, address: fromEnv as `0x${string}` } : d;
  }
  if (!fromEnv) throw new Error("Missing deployments/0g-testnet.json and AGENTDAO_ADDRESS");
  return {
    network: "0gTestnet",
    chainId: getChainId(),
    address: fromEnv as `0x${string}`,
    blockNumber: 0,
    treasury: "0x0000000000000000000000000000000000000000",
  };
}
