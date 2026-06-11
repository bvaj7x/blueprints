# Blueprint AI 🧠✨

**Transform simple ideas into production-ready AI system prompts.**

Blueprint AI is a modern web platform that converts short user queries into deeply structured, optimized system prompts for AI models. Built with a microservices architecture for performance and scalability.

## Architecture

```
┌─────────────┐     ┌──────────────┐     ┌──────────────┐
│  Frontend   │────▶│  API Gateway │────▶│  AI Service  │
│  Next.js 14 │◀────│  Express/TS  │◀────│  FastAPI/Py  │
│  :3000      │     │  :4000       │     │  :8000       │
└─────────────┘     └──────────────┘     └──────────────┘
```

## Quick Start

### Prerequisites
- Node.js 20+
- Python 3.12+
- npm / pip (for local development)

### 1. Clone & Setup

```bash
# Backend
cd backend && npm install && cd ..

# AI Service
cd ai-service && python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt && cd ..

# Frontend
cd frontend && npm install && cd ..
```

### 2. Configure Environment

```bash
cp .env.example .env
# Edit .env with your settings (API keys are optional — local templates work without them)
```

### 3. Run (Local Development)

**Terminal 1 — AI Service:**
```bash
cd ai-service && source venv/bin/activate && uvicorn app.main:app --reload --port 8000
```

**Terminal 2 — Backend API:**
```bash
cd backend && npm run dev
```

**Terminal 3 — Frontend:**
```bash
cd frontend && npm run dev
```

Open **http://localhost:3000** in your browser.

### 4. Run (Docker)

```bash
docker compose up --build
```

## Features

- 🎯 **Smart prompt generation**: Detects task type (content, code, analysis, etc.)
- 🤖 **AI-powered** (optional): Uses OpenAI API when key is configured
- 📦 **Fallback engine**: Local template generator works without any API keys
- ✨ **Beautiful UI**: Dark theme, smooth animations, typing effect
- 📋 **One-click copy**: Copy generated prompts to clipboard
- 🔒 **Secure**: All secrets in environment variables, no hardcoded tokens

## Tech Stack

| Component | Technology |
|-----------|-----------|
| Frontend | Next.js 14, TypeScript, Tailwind CSS, Framer Motion |
| API Gateway | Express, TypeScript, express-validator, rate-limit |
| AI Service | Python, FastAPI, OpenAI SDK |
| Infra | Docker, Docker Compose |

## Project Structure

```
blueprint-ai/
├── frontend/          # Next.js web app
│   └── src/
│       ├── app/       # Pages & layout
│       ├── components/# UI components
│       └── lib/       # API client
├── backend/           # Express API Gateway
│   └── src/
│       ├── routes/    # Route definitions
│       ├── controllers/
│       ├── services/  # Business logic
│       └── middleware/
├── ai-service/        # Python AI service
│   └── app/
│       ├── routers/   # FastAPI endpoints
│       └── services/  # Prompt engine & AI integration
├── docker-compose.yml
└── .env.example
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Backend port | `4000` |
| `FRONTEND_URL` | Frontend URL for CORS | `http://localhost:3000` |
| `OPENAI_API_KEY` | Your OpenAI API key (optional) | — |
| `OPENAI_MODEL` | Model to use | `gpt-4o` |
| `MAX_TOKENS` | Max tokens for generation | `1500` |
| `NEXT_PUBLIC_API_URL` | Frontend → Backend URL | `http://localhost:4000/api` |

## License

MIT