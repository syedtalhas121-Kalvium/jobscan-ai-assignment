#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
cd frontend
npm run build >/tmp/jobscan-frontend-build.log
cd ../backend
if OPENROUTER_API_KEY='' JWT_SECRET='test-secret' node src/server.js >/tmp/jobscan-no-key.log 2>&1; then
  echo 'ERROR: server started without API key' >&2
  exit 1
fi
OPENROUTER_API_KEY='test-key' JWT_SECRET='test-secret' PORT=3123 node src/server.js >/tmp/jobscan-server.log 2>&1 &
server_pid=$!
trap 'kill "$server_pid" 2>/dev/null || true' EXIT
sleep 1
health=$(curl -fsS http://localhost:3123/health)
case "$health" in *'"status":"ok"'*'"service":"jobscan-ai"'*) ;; *) echo "Unexpected health response: $health"; exit 1;; esac
long_body=$(python3 -c "import json; print(json.dumps({'text': 'A' * 3001}))")
response=$(curl -sS -X POST http://localhost:3123/api/analyze -H 'Content-Type: application/json' -H 'Authorization: Bearer invalid' -d "$long_body")
case "$response" in *'"error":"unauthorized"'*) ;; *) echo "Unexpected auth response: $response"; exit 1;; esac
printf 'frontend_build=passed\nmissing_secret_guard=passed\nhealth=%s\nauth_guard=passed\n' "$health"
