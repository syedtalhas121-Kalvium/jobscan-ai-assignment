# JobScan AI

## What Problem This Solves
I personally spend time extracting role requirements from inconsistent job descriptions, so JobScan AI turns a job description into a consistent, structured summary of the title, seniority, skills, responsibilities, compensation, industry, and work policy.

## Live URL
The backend is deployed as a Render Web Service. Set the deployed URL in this section after creating the service.

## Model Used and Why
**Model:** `openai/gpt-4o-mini` via OpenRouter.

It was chosen because it provides reliable structured JSON output for this analysis task while keeping input and output costs low.

## API Contract
`POST /api/analyze` requires a JWT bearer token and a JSON body containing a `text` string. The endpoint rejects empty input, limits input to 3,000 characters, applies per-user rate limiting, and returns a structured `analysis` object with `characterCount`.

`GET /health` returns `{ "status": "ok", "service": "jobscan-ai" }` together with a timestamp.

## Where the API Call Lives
The OpenRouter API call lives in `backend/src/services/aiService.js` in `callAI()`. Prompt construction is isolated in `backend/src/utils/promptBuilder.js` in `buildPrompt()`. Authentication, rate limiting, and input validation run in that order in `backend/src/routes/aiRoutes.js`.

## Security and Reliability Guardrails
The API key is read only from `process.env.OPENROUTER_API_KEY`; the repository contains only a placeholder in `backend/.env.example`, and `.env` files are ignored. Startup fails clearly when required secrets are missing. The service uses a 15-second abort timeout, logs production token usage with an `[AI_USAGE]` marker, and returns a safe fallback response instead of exposing upstream errors.

## Rate Limit
The endpoint allows 20 requests per user per hour. At the documented production cost per request, this limits the maximum AI spend attributable to one user during an hour while still allowing normal interactive use.

## Running Costs
Token numbers must be copied from actual production Render `[AI_USAGE]` logs after live verification. The completed values and calculation are recorded in `COST_ESTIMATE.md` and repeated here once the Render deployment is available.

## Local Setup
1. `cd backend && npm install`
2. `cp .env.example .env` and set `OPENROUTER_API_KEY` and `JWT_SECRET`.
3. Run `npm start`.
4. In another terminal, run `cd frontend && npm install && npm run dev`.

## Deployment Documentation
See [`DEPLOYMENT_LOG.md`](./DEPLOYMENT_LOG.md) for pre-deployment checks, deployment timestamps, failures and fixes, live endpoint evidence, and the production token-cost calculation.

## Submission Status
The repository is public and the feature branch is prepared for review. Render deployment was skipped by request; production URL and token-cost evidence remain explicitly marked as pending in `DEPLOYMENT_LOG.md`.
