# Blueprint AI

A tool that transforms short, vague user prompts into well-structured, optimized system instructions for Large Language Models. Input a basic idea, and get a production-ready AI prompt to use in your workflow.

The project is built on a microservices architecture, keeping the frontend, API gateway, and AI generation service completely independent.

## Tech Stack

* **Frontend:** Next.js 14 (TypeScript) styled with Tailwind CSS, featuring smooth animations powered by Framer Motion. Includes a dark theme and a typewriter effect for AI text generation.
* **API Gateway:** Express (TypeScript) handles incoming requests, request validation, and rate-limiting.
* **AI Service:** Python (FastAPI) handles the connection to LLM provider APIs.
* **Infrastructure:** Docker and Docker Compose for containerization and quick local orchestration.

> **Note:** If you do not have any LLM API keys configured, the project automatically switches to a local Fallback Engine that builds prompts using pre-defined templates entirely offline.

## Project Structure

```text
blueprint-ai/
├── frontend/          # Next.js user interface
│   └── src/
│       ├── app/       # Routing and pages
│       ├── components/# UI elements (Forms, chat boxes, buttons)
│       └── lib/       # API client for backend requests
├── backend/           # Express API Gateway (Validation & Security)
│   └── src/
│       ├── routes/    # API endpoints
│       └── controllers/# Gateway route logic
├── ai-service/        # Isolated Python service
│   └── app/
│       └── services/  # Core prompt engineering logic
├── docker-compose.yml # Single-command container deployment setup
└── .env.example       # Environment configuration template
