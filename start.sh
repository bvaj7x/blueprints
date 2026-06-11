#!/bin/bash
# Blueprint AI — запуск всех сервисов для локальной разработки

set -e

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
echo "🚀 Blueprint AI — Starting all services..."
echo ""

cleanup() {
    echo ""
    echo "🛑 Stopping all services..."
    kill $AI_PID $BACKEND_PID $FRONTEND_PID 2>/dev/null || true
    exit 0
}
trap cleanup SIGINT SIGTERM

# 1. AI Service (Python FastAPI)
echo "[1/3] Starting AI Service (Python FastAPI) on port 8000..."
cd "$ROOT_DIR/ai-service"
if [ ! -d "venv" ]; then
    python3 -m venv venv
fi
source venv/bin/activate
pip install -q -r requirements.txt 2>/dev/null
uvicorn app.main:app --reload --port 8000 &
AI_PID=$!
cd "$ROOT_DIR"

sleep 2

# 2. Backend (Express TypeScript)
echo "[2/3] Starting Backend API (Express) on port 4000..."
cd "$ROOT_DIR/backend"
npm run dev &
BACKEND_PID=$!
cd "$ROOT_DIR"

sleep 2

# 3. Frontend (Next.js)
echo "[3/3] Starting Frontend (Next.js) on port 3000..."
cd "$ROOT_DIR/frontend"
npm run dev &
FRONTEND_PID=$!
cd "$ROOT_DIR"

echo ""
echo "✅ All services started!"
echo "   ┌──────────────────────────────────────────────────┐"
echo "   │  Frontend:   http://localhost:3000               │"
echo "   │  Backend:    http://localhost:4000               │"
echo "   │  AI Service: http://localhost:8000               │"
echo "   └──────────────────────────────────────────────────┘"
echo ""
echo "   Press Ctrl+C to stop all services"
echo ""

wait