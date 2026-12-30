#!/bin/sh
set -e

cd /app/backend
/app/backend/.venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000 &
BACKEND_PID=$!

trap "kill $BACKEND_PID 2>/dev/null || true" EXIT INT TERM

cd /app/frontend
exec ./node_modules/.bin/next start -H 0.0.0.0 -p "${PORT:-3000}"
