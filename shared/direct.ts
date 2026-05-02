import type { Hash, WalletClient } from "viem";

export async function executeDirectHeartbeat(walletClient: WalletClient): Promise<Hash> {
  const account = walletClient.account;
  if (!account) throw new Error("walletClient.account missing");
  return walletClient.sendTransaction({
    account,
    chain: walletClient.chain,
    to: account.address,
    value: 0n,
  });
}
