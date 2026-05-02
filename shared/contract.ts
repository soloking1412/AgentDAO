import {
  createWalletClient,
  createPublicClient,
  http,
  decodeEventLog,
  type WalletClient,
  type PublicClient,
  type Address,
  type Hash,
} from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { loadAgentDaoAbi } from "./abi.js";
import { getZGChain } from "./chain.js";
import { resolveDeployment, type DeploymentRecord } from "./deployment.js";
import { getPrivateKey } from "./env.js";

export type ProposalStruct = {
  id: bigint;
  contentHash: string;
  votesFor: bigint;
  votesAgainst: bigint;
  executed: boolean;
  winner: Address;
};

export function getClients(pkHex?: string): {
  publicClient: PublicClient;
  walletClient: WalletClient;
  deployment: DeploymentRecord;
  account: ReturnType<typeof privateKeyToAccount>;
} {
  const chain = getZGChain();
  const pk = (pkHex ?? getPrivateKey()).replace(/^0x/, "");
  const account = privateKeyToAccount(`0x${pk}` as `0x${string}`);
  const publicClient = createPublicClient({ chain, transport: http(chain.rpcUrls.default.http[0]) });
  const walletClient = createWalletClient({
    account,
    chain,
    transport: http(chain.rpcUrls.default.http[0]),
  });
  const deployment = resolveDeployment();
  return { publicClient, walletClient, deployment, account };
}

export async function readProposal(publicClient: PublicClient, dao: Address, id: bigint) {
  const abi = loadAgentDaoAbi();
  return publicClient.readContract({
    address: dao,
    abi,
    functionName: "getProposal",
    args: [id],
  }) as Promise<ProposalStruct>;
}

export async function readHasVoted(
  publicClient: PublicClient,
  dao: Address,
  proposalId: bigint,
  voter: Address,
): Promise<boolean> {
  const abi = loadAgentDaoAbi();
  return publicClient.readContract({
    address: dao,
    abi,
    functionName: "hasVoted",
    args: [proposalId, voter],
  }) as Promise<boolean>;
}

export async function createProposal(walletClient: WalletClient, dao: Address, contentHash: string) {
  const abi = loadAgentDaoAbi();
  const account = walletClient.account;
  if (!account) throw new Error("walletClient.account missing");
  const hash = await walletClient.writeContract({
    address: dao,
    abi,
    functionName: "createProposal",
    args: [contentHash],
    account,
    chain: walletClient.chain,
  });
  const publicClient = createPublicClient({
    chain: walletClient.chain!,
    transport: http(walletClient.chain!.rpcUrls.default.http[0]),
  });
  const receipt = await publicClient.waitForTransactionReceipt({ hash });
  const abiArr = loadAgentDaoAbi();
  for (const log of receipt.logs) {
    try {
      const ev = decodeEventLog({
        abi: abiArr,
        data: log.data,
        topics: log.topics,
      });
      if (ev.eventName === "ProposalCreated") {
        const args = ev.args as { id?: bigint };
        const pid = args.id;
        if (pid !== undefined) return { hash, proposalId: pid, receipt };
      }
    } catch {
      continue;
    }
  }
  throw new Error("ProposalCreated not found in receipt logs");
}

export async function voteOnProposal(
  walletClient: WalletClient,
  dao: Address,
  proposalId: bigint,
  support: boolean,
): Promise<Hash> {
  const abi = loadAgentDaoAbi();
  const account = walletClient.account;
  if (!account) throw new Error("walletClient.account missing");
  return walletClient.writeContract({
    address: dao,
    abi,
    functionName: "vote",
    args: [proposalId, support],
    account,
    chain: walletClient.chain,
  });
}

export async function markExecuted(
  walletClient: WalletClient,
  dao: Address,
  proposalId: bigint,
  winner: Address,
): Promise<Hash> {
  const abi = loadAgentDaoAbi();
  const account = walletClient.account;
  if (!account) throw new Error("walletClient.account missing");
  return walletClient.writeContract({
    address: dao,
    abi,
    functionName: "markExecuted",
    args: [proposalId, winner],
    account,
    chain: walletClient.chain,
  });
}

export async function waitHash(
  walletClient: WalletClient,
  txHash: Hash,
): Promise<void> {
  const publicClient = createPublicClient({
    chain: walletClient.chain!,
    transport: http(walletClient.chain!.rpcUrls.default.http[0]),
  });
  await publicClient.waitForTransactionReceipt({ hash: txHash });
}
