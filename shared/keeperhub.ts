type ExecutionResp = {
  id?: string;
  executionId?: string;
  data?: { txHash?: string };
  txHash?: string;
};

function pickExecutionId(body: ExecutionResp): string | undefined {
  return body.executionId ?? body.id;
}

function pickTxHash(obj: unknown): string | undefined {
  if (!obj || typeof obj !== "object") return undefined;
  const o = obj as Record<string, unknown>;
  const direct =
    (typeof o.txHash === "string" && o.txHash) ||
    (typeof o.transactionHash === "string" && o.transactionHash);
  if (direct) return direct;
  const output = o.output;
  if (output && typeof output === "object") return pickTxHash(output);
  const data = o.data;
  if (data && typeof data === "object") return pickTxHash(data);
  return undefined;
}

export async function executeViaKeeperHub(payload: unknown): Promise<string | null> {
  const base = (process.env.KEEPERHUB_API_BASE ?? "https://app.keeperhub.com/api").replace(/\/$/, "");
  const key = process.env.KEEPERHUB_API_KEY ?? "";
  const workflowId = process.env.KEEPERHUB_WORKFLOW_ID ?? "";
  if (!key || !workflowId) return null;

  const execUrl = `${base}/workflows/${workflowId}/execute`;
  const res = await fetch(execUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({ input: payload }),
  });

  if (!res.ok) {
    throw new Error(`KeeperHub execute HTTP ${res.status}: ${await res.text()}`);
  }

  const body = (await res.json()) as ExecutionResp;
  const execId = pickExecutionId(body);
  let tx = pickTxHash(body);

  if (execId && !tx) {
    const deadline = Date.now() + 120_000;
    const pollUrl = `${base}/workflows/executions/${execId}/status`;
    while (Date.now() < deadline) {
      await new Promise((r) => setTimeout(r, 1500));
      const poll = await fetch(pollUrl, {
        headers: { Authorization: `Bearer ${key}` },
      });
      if (!poll.ok) continue;
      const st = await poll.json();
      tx = pickTxHash(st);
      const status = typeof st === "object" && st && "status" in st ? String((st as { status?: unknown }).status) : "";
      if (tx) break;
      if (status === "failed" || status === "error") throw new Error(`KeeperHub execution failed`);
      if (status === "completed" || status === "success") break;
    }
  }

  return tx ?? null;
}
