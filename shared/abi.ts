import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Abi } from "viem";

export function loadAgentDaoAbi(): Abi {
  const p = join(process.cwd(), "artifacts", "contracts", "AgentDAO.sol", "AgentDAO.json");
  const raw = readFileSync(p, "utf8");
  const j = JSON.parse(raw) as { abi: Abi };
  return j.abi;
}
