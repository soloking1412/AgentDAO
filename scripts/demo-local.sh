#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
export DEVIL_CAST_VOTE="${DEVIL_CAST_VOTE:-0}"
export EXECUTION_MODE="${EXECUTION_MODE:-direct}"
pnpm agentdao run -- "${1:-Grow the treasury by 20% this month}"
