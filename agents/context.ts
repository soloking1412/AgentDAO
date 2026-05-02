import type { Address, PublicClient, WalletClient } from "viem";
import { getClients } from "../shared/contract.js";

export type AgentCtx = {
  publicClient: PublicClient;
  walletClient: WalletClient;
  dao: Address;
  account: Address;
};

export function makeCtx(privateKey?: string): AgentCtx {
  const { publicClient, walletClient, deployment, account } = getClients(privateKey);
  return {
    publicClient,
    walletClient,
    dao: deployment.address,
    account: account.address,
  };
}
