#!/usr/bin/env bash
# Starts backend (:8000) and UI (:5173). Ctrl+C stops both.
set -euo pipefail
cd "$(dirname "$0")"

if [ -f .env ]; then set -a; . ./.env; set +a; fi

for cmd in python3 npm; do
  if ! command -v "$cmd" >/dev/null 2>&1; then
    echo "Error: '$cmd' not found. Install it (see README) and open a new terminal." >&2
    exit 1
  fi
done

if [ ! -x backend/.venv/bin/python ]; then
  python3 -m venv backend/.venv
  backend/.venv/bin/pip install -r backend/requirements.txt
fi
if [ ! -d ui/node_modules ]; then (cd ui && npm install); fi

trap 'kill 0' EXIT INT TERM
(cd backend && .venv/bin/uvicorn app.main:app --reload --port 8000) &
(cd ui && npm run dev) &
wait
