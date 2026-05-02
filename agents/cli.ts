import { setTimeout as sleep } from "node:timers/promises";
import { makeCtx } from "./context.js";
import { DirectBus } from "./bus.js";
import { runProposer } from "./proposer.js";
import { runResearcher } from "./researcher.js";
import { runDevil } from "./devil.js";
import { runTreasurer } from "./treasurer.js";
import { axlRecv, decodeAxlJson, axlTopology } from "../shared/axl.js";
function axlPort(role: string): number {
  const m: Record<string, string> = {
    proposer: "AXL_PROPOSER_API_PORT",
    researcher: "AXL_RESEARCHER_API_PORT",
    devil: "AXL_DEVIL_API_PORT",
    treasurer: "AXL_TREASURER_API_PORT",
  };
  const env = m[role];
  if (!env) throw new Error(`unknown role ${role}`);
  return Number(process.env[env] ?? defaultPort(role));
}

function defaultPort(role: string): number {
  if (role === "proposer") return 9002;
  if (role === "researcher") return 9012;
  if (role === "devil") return 9022;
  return 9032;
}

function axlPeers() {
  return {
    researcher: process.env.RESEARCHER_PEER_ID ?? "",
    devil: process.env.DEVIL_PEER_ID ?? "",
    treasurer: process.env.TREASURER_PEER_ID ?? "",
  };
}

async function cmdListen(port: number) {
  console.info("listening on", port);
  while (true) {
    try {
      const buf = await axlRecv(port);
      console.info(JSON.stringify(decodeAxlJson(buf)));
    } catch {
      /* empty */
    }
    await sleep(1500);
  }
}

async function cmdTopology(port: number) {
  console.info(JSON.stringify(await axlTopology(port)));
}

const [, , cmd, ...rest] = process.argv;

if (cmd === "listen") {
  await cmdListen(Number(rest[0] ?? 9002));
} else if (cmd === "topology") {
  await cmdTopology(Number(rest[0] ?? 9002));
} else if (cmd === "proposer") {
  const ctx = makeCtx();
  const bus = new DirectBus();
  const goal = rest.join(" ").trim() || "Grow the treasury by 20% this month";
  const p = axlPort("proposer");
  const peer = axlPeers();
  await runProposer(ctx, goal, bus, {
    port: p,
    researcher: peer.researcher || undefined,
    devil: peer.devil || undefined,
  });
} else if (cmd === "researcher") {
  const ctx = makeCtx();
  const bus = new DirectBus();
  const p = axlPort("researcher");
  await runResearcher(ctx, bus, {
    port: p,
    devilPeer: axlPeers().devil || undefined,
  });
} else if (cmd === "devil") {
  const ctx = makeCtx();
  const bus = new DirectBus();
  const p = axlPort("devil");
  await runDevil(ctx, bus, {
    port: p,
    treasurerPeer: axlPeers().treasurer || undefined,
  });
} else if (cmd === "treasurer") {
  const ctx = makeCtx();
  const bus = new DirectBus();
  await runTreasurer(ctx, bus);
} else {
  console.error(`Usage:
  tsx agents/cli.ts listen [port]
  tsx agents/cli.ts topology [port]
  tsx agents/cli.ts proposer [goal...]
  tsx agents/cli.ts researcher | devil | treasurer   (expects DirectBus filled — use index.ts for full demo)
`);
  process.exit(1);
}
