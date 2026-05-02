import { mkdtempSync, readFileSync, unlinkSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { Indexer, MemData } from "@0glabs/0g-ts-sdk";
import { Wallet, JsonRpcProvider } from "ethers";
import { getRpcUrl, getStorageIndexer } from "./env.js";

export type StoredEnvelope = {
  key: string;
  value: unknown;
  timestamp: number;
};

async function getSigner() {
  const pk = process.env.PRIVATE_KEY;
  if (!pk) throw new Error("PRIVATE_KEY not set");
  const provider = new JsonRpcProvider(getRpcUrl());
  return new Wallet(pk, provider);
}

export async function uploadJson(key: string, value: unknown): Promise<string> {
  const signer = await getSigner();
  const indexer = new Indexer(getStorageIndexer());
  const body: StoredEnvelope = { key, value, timestamp: Date.now() };
  const bytes = new Uint8Array(Buffer.from(JSON.stringify(body), "utf8"));
  const file = new MemData(Array.from(bytes));
  const [tree, treeErr] = await file.merkleTree();
  if (treeErr) throw treeErr;
  if (!tree) throw new Error("Merkle tree missing");
  const [tx, upErr] = await indexer.upload(
    file,
    getRpcUrl(),
    signer as unknown as Parameters<Indexer["upload"]>[2],
  );
  if (upErr) throw upErr;
  if (!tx?.rootHash) throw new Error("Upload missing rootHash");
  return tx.rootHash;
}

export async function readState(rootHash: string): Promise<StoredEnvelope> {
  const indexer = new Indexer(getStorageIndexer());
  const dir = mkdtempSync(join(tmpdir(), "agentdao-"));
  const out = join(dir, "blob");
  try {
    const err = await indexer.download(rootHash, out, true);
    if (err) throw err;
    const raw = readFileSync(out, "utf8");
    return JSON.parse(raw) as StoredEnvelope;
  } finally {
    try {
      unlinkSync(out);
    } catch {
      /* ignore */
    }
  }
}

export async function appendLog(entry: unknown): Promise<string> {
  return uploadJson(`log_${Date.now()}`, entry);
}
