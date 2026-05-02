type Line = { t: number; msg: string };

const lines: Line[] = [];

export function pushActivity(msg: string) {
  lines.push({ t: Date.now(), msg });
  if (lines.length > 400) lines.splice(0, lines.length - 400);
}

export function snapshotActivity(): Line[] {
  return [...lines];
}

let lastRunAt = 0;
const RUN_GAP_MS = 25_000;

export function rateAllowRun(): boolean {
  const now = Date.now();
  if (now - lastRunAt < RUN_GAP_MS) return false;
  lastRunAt = now;
  return true;
}
