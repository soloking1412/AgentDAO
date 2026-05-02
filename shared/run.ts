import type { WalletClient } from "viem";
import { executeViaKeeperHub } from "./keeperhub.js";
import { executeDirectHeartbeat } from "./direct.js";

export type ExecutionMode = "auto" | "keeperhub" | "direct";

export function executionMode(): ExecutionMode {
  const m = (process.env.EXECUTION_MODE ?? "auto").toLowerCase();
  if (m === "keeperhub" || m === "direct") return m;
  return "auto";
}

export async function executePayload(walletClient: WalletClient, payload: unknown): Promise<string> {
  const mode = executionMode();
  const useKh =
    mode === "keeperhub" ||
    (mode === "auto" && process.env.KEEPERHUB_API_KEY && process.env.KEEPERHUB_WORKFLOW_ID);

  if (useKh) {
    const tx = await executeViaKeeperHub(payload);
    if (tx) return tx;
    if (mode === "keeperhub") throw new Error("KeeperHub did not return a tx hash");
  }

  const h = await executeDirectHeartbeat(walletClient);
  return h;
}
