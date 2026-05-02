"use client";

import { useCallback, useEffect, useState } from "react";

type ProposalLatest = {
  id: string;
  contentHash: string;
  votesFor: string;
  votesAgainst: string;
  executed: boolean;
  winner: string;
  strategies: unknown;
};

type ProposalResp = {
  proposalCount?: string;
  latest?: ProposalLatest | null;
  error?: string;
};

type FeedLine = { t: number; msg: string };

export default function Home() {
  const [goal, setGoal] = useState("Grow the treasury by 20% this month");
  const [busy, setBusy] = useState(false);
  const [proposal, setProposal] = useState<ProposalResp | null>(null);
  const [feed, setFeed] = useState<FeedLine[]>([]);
  const [runErr, setRunErr] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const [p, f] = await Promise.all([
      fetch("/api/proposals").then((r) => r.json() as Promise<ProposalResp>),
      fetch("/api/feed").then((r) => r.json() as Promise<{ lines: FeedLine[] }>),
    ]);
    setProposal(p);
    setFeed(f.lines ?? []);
  }, []);

  useEffect(() => {
    void refresh();
    const id = setInterval(() => void refresh(), 3000);
    return () => clearInterval(id);
  }, [refresh]);

  async function runPipeline() {
    setBusy(true);
    setRunErr(null);
    try {
      const res = await fetch("/api/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goal }),
      });
      const j = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) setRunErr(j.error ?? `HTTP ${res.status}`);
      await refresh();
    } catch (e) {
      setRunErr(e instanceof Error ? e.message : "request failed");
    } finally {
      setBusy(false);
    }
  }

  const latest = proposal?.latest;

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-10 px-6 py-14">
      <header className="space-y-3 border-b border-line pb-10">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent">AgentDAO</p>
        <h1 className="text-3xl font-semibold tracking-tight text-white md:text-4xl">
          Agent-driven proposals on 0G
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted">
          Goal in, strategies out: proposer, researcher, devil&apos;s advocate, and treasurer
          coordinate through storage and optional AXL, then vote and execute on-chain.
        </p>
      </header>

      <section className="grid gap-6 md:grid-cols-[1.2fr_1fr]">
        <div className="space-y-3 rounded-xl border border-line bg-card p-6 shadow-lg shadow-black/40">
          <h2 className="text-sm font-medium text-white">Goal</h2>
          <textarea
            className="min-h-[120px] w-full resize-y rounded-lg border border-line bg-surface px-3 py-2 text-sm text-slate-100 outline-none ring-accent/40 focus:ring-2"
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
          />
          <button
            type="button"
            onClick={() => void runPipeline()}
            disabled={busy}
            className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-surface disabled:opacity-50"
          >
            {busy ? "Running pipeline…" : "Run agent pipeline"}
          </button>
          {runErr ? <p className="text-sm text-red-400">{runErr}</p> : null}
          {proposal?.error ? <p className="text-sm text-amber-400">{proposal.error}</p> : null}
        </div>

        <div className="rounded-xl border border-line bg-card p-6">
          <h2 className="text-sm font-medium text-white">Contract snapshot</h2>
          <dl className="mt-4 space-y-2 font-mono text-xs text-muted">
            <div className="flex justify-between gap-4">
              <dt>proposalCount</dt>
              <dd className="text-right text-slate-200">{proposal?.proposalCount ?? "—"}</dd>
            </div>
            {latest ? (
              <>
                <div className="flex justify-between gap-4">
                  <dt>latest id</dt>
                  <dd className="text-right text-slate-200">{latest.id}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt>votesFor / against</dt>
                  <dd className="text-right text-slate-200">
                    {latest.votesFor} / {latest.votesAgainst}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt>executed</dt>
                  <dd className="text-right text-slate-200">{String(latest.executed)}</dd>
                </div>
                <div className="break-all pt-2 text-[11px] leading-snug">
                  <span className="text-muted">contentHash </span>
                  <span className="text-slate-300">{latest.contentHash}</span>
                </div>
              </>
            ) : (
              <p className="mt-4 text-xs text-muted">No proposals yet.</p>
            )}
          </dl>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-line bg-card p-6">
          <h2 className="text-sm font-medium text-white">Strategies</h2>
          <div className="mt-4 space-y-3">
            {Array.isArray(latest?.strategies) ? (
              (latest?.strategies as { id?: string; title?: string; description?: string }[]).map(
                (s) => (
                  <article key={s.id ?? s.title} className="rounded-lg border border-line/80 p-4">
                    <h3 className="text-sm font-medium text-white">{s.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-muted">{s.description}</p>
                  </article>
                ),
              )
            ) : (
              <p className="text-xs text-muted">
                Strategy payloads appear here once 0G Storage download succeeds for the latest
                content hash.
              </p>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-line bg-card p-6">
          <h2 className="text-sm font-medium text-white">Live feed</h2>
          <ul className="mt-4 max-h-[420px] space-y-2 overflow-y-auto font-mono text-[11px] text-muted">
            {feed.length === 0 ? (
              <li>No dashboard events yet.</li>
            ) : (
              feed.map((l, i) => (
                <li key={`${l.t}-${i}`} className="border-b border-line/40 pb-2">
                  <span className="text-slate-500">
                    {new Date(l.t).toLocaleTimeString()}
                  </span>{" "}
                  {l.msg}
                </li>
              ))
            )}
          </ul>
        </div>
      </section>
    </main>
  );
}
