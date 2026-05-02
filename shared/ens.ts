import { createPublicClient, http } from "viem";
import { mainnet } from "viem/chains";
import { normalize } from "viem/ens";

const client = createPublicClient({
  chain: mainnet,
  transport: http(),
});

export async function resolveAgent(ensName: string): Promise<`0x${string}` | null> {
  const address = await client.getEnsAddress({ name: normalize(ensName) });
  return address;
}

export async function getAgentMetadata(ensName: string): Promise<string | null> {
  const text = await client.getEnsText({ name: normalize(ensName), key: "description" });
  return text;
}
