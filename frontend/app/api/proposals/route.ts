import { readFileSync, unlinkSync } from "node:fs";
import { join } from "node:path";
import { repoRoot } from "@/lib/repo";
import { getDashboardPublicClient, loadAgentDaoAbi, loadDaoAddress } from "@/lib/contract-server";

export async function GET() {
  try {
    const client = getDashboardPublicClient();
    const dao = loadDaoAddress();
    const abi = loadAgentDaoAbi();
    const count = (await client.readContract({
      address: dao,
      abi,
      functionName: "proposalCount",
    })) as bigint;

    if (count === 0n) {
      return Response.json({ proposalCount: "0", latest: null });
    }

    const lastId = count - 1n;
    const proposal = (await client.readContract({
      address: dao,
      abi,
      functionName: "getProposal",
      args: [lastId],
    })) as {
      id: bigint;
      contentHash: string;
      votesFor: bigint;
      votesAgainst: bigint;
      executed: boolean;
      winner: `0x${string}`;
    };

    let strategies: unknown = null;
    const hash = proposal.contentHash?.trim();
    if (hash && hash.startsWith("0x")) {
      try {
        const tmp = join(repoRoot(), "var", `dl-${lastId}.json`);
        const { Indexer } = await import("@0glabs/0g-ts-sdk");
        const indexerUrl =
          process.env.ZG_STORAGE_INDEXER ?? "https://indexer-storage-testnet-turbo.0g.ai";
        const indexer = new Indexer(indexerUrl);
        const err = await indexer.download(hash, tmp, true);
        if (!err) {
          try {
            const raw = readFileSync(tmp, "utf8");
            const parsed = JSON.parse(raw) as { value?: unknown };
            strategies = parsed.value ?? parsed;
          } finally {
            try {
              unlinkSync(tmp);
            } catch {
              /* ignore */
            }
          }
        }
      } catch {
        strategies = null;
      }
    }

    return Response.json({
      proposalCount: count.toString(),
      latest: {
        id: proposal.id.toString(),
        contentHash: proposal.contentHash,
        votesFor: proposal.votesFor.toString(),
        votesAgainst: proposal.votesAgainst.toString(),
        executed: proposal.executed,
        winner: proposal.winner,
        strategies,
      },
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "error";
    return Response.json({ error: msg }, { status: 500 });
  }
}
