import { join } from "node:path";

export function repoRoot(): string {
  return join(process.cwd(), "..");
}
