# Personal Website (local draft)

Minimal personal site: login, personal documents, finance portfolio CSV, and a chat page backed by a LangGraph echo bot. Runs on localhost.

## Prerequisites
- Python 3.11+
- Node 18+

## Setup and run
```bash
cp .env.example .env        # optional; see variables below
./run.sh                    # creates backend/.venv, installs deps, starts both servers
```
Open http://localhost:5173. The UI proxies `/api` to the backend on http://localhost:8000.

Manual run (two terminals, from the repo root):
```bash
# backend
python3 -m venv backend/.venv
backend/.venv/bin/pip install -r backend/requirements.txt
set -a; [ -f .env ] && . ./.env; set +a
cd backend && .venv/bin/uvicorn app.main:app --reload --port 8000

# ui
cd ui && npm install && npm run dev
```

Tests: `cd backend && .venv/bin/python -m pytest -q` (uses a temp data dir).
UI checks: `cd ui && npx tsc --noEmit && npm run build`.

## Environment variables
| Name | Default | Purpose |
|---|---|---|
| `JWT_SECRET` | generated at startup | Signs session cookies. If empty, a temporary secret is generated and sessions reset on restart. |
| `COOKIE_SECURE` | `false` | Set `true` when served over HTTPS. |
| `DATA_DIR` | `./data` | Local storage root (relative paths resolve against the repo root). |
| `LOG_LEVEL` | `INFO` | Python log level. |
| `AZURE_OPENAI_ENDPOINT` | empty | Azure AI Foundry resource endpoint for the profile chatbot, e.g. `https://<name>.openai.azure.com`. |
| `AZURE_OPENAI_API_KEY` | empty | Key for that resource. Without endpoint and key the chatbot returns 503. |
| `AZURE_OPENAI_DEPLOYMENT` | `gpt-6-luna` | Deployment name of the chat model in Foundry. |
| `PROFILE_RESUME_PATH` | `<DATA_DIR>/Jaydev_Data& AI_Architect_new.pdf` | Resume PDF the chatbot answers from. |
| `USE_SYSTEM_CERTS` | `false` | Set `true` to make HTTPS use the OS trust store (truststore), for corporate networks. |

## Folder map
- `ui/` React + TypeScript + Tailwind (`src/pages`, `components`, `api`, `auth`, `profile` for the public home page)
- `backend/app/core/` config and logging
- `backend/app/auth/` signup/login, argon2 hashing, JWT cookie, JSON user store
- `backend/app/storage/` `Storage` interface and `LocalStorage`
- `backend/app/documents/`, `finance/`, `agent_chat/` routes
- `backend/app/profile_chat/` public profile chatbot (resume retrieval, LangGraph agent, route, rate limiter)
- `backend/tests/` pytest; `backend/sample/portfolio.csv` sample portfolio
- `data/` runtime data (gitignored): `users.json`, `users/{username}/...`

## Public profile
`/` is a public page (no login) built from the resume. Login sits at the top right; when logged in it shows Dashboard.
- Edit the text in `ui/src/profile/profileData.ts`. Sections with empty data are hidden.
- Replace the downloadable resume by overwriting `ui/public/resume/Jaydev_Dinda_Resume.pdf` (keep the name, or update `resumeUrl`).
- Theme colors: `brand` (indigo) and `accent` (violet) in `ui/tailwind.config.js`.
- Everything in `profileData.ts` and `ui/public/` is public and committed to git, including email, phone and the resume.

## Profile chatbot
A floating "Ask about Jaydev" widget on the public page `/`. It calls `POST /api/profile-chat` (no login). A LangGraph agent with one tool, `search_resume`, retrieves passages from the resume PDF (keyword/BM25 search) and a GPT model deployed in Azure AI Foundry answers from them.
- Put `AZURE_OPENAI_ENDPOINT`, `AZURE_OPENAI_API_KEY` and `AZURE_OPENAI_DEPLOYMENT` in `.env`. `.env` is gitignored; never commit a key.
- The backend calls the Azure OpenAI v1 API (`<endpoint>/openai/v1/`, no `api-version`) through `ChatOpenAI` in `backend/app/profile_chat/agent.py`. Find the endpoint and key in the Foundry portal under your resource's Keys and Endpoint (use the resource endpoint, not the project endpoint).
- The resume is read from `PROFILE_RESUME_PATH`, default `<DATA_DIR>/Jaydev_Data& AI_Architect_new.pdf`. It is loaded on the first question, not at startup.
- On corporate networks install packages with `backend/.venv/bin/pip install --use-feature=truststore -r backend/requirements.txt`, and set `USE_SYSTEM_CERTS=true` so the app uses the OS trust store at runtime.
- Corporate firewalls (for example Zscaler) may block the AI endpoint. The chat then shows a friendly error.
- Swap point for advanced RAG: implement the `Retriever` protocol in `backend/app/profile_chat/knowledge.py` (for example embeddings) and return it from `get_retriever()`.
- The endpoint is public and rate limited to 10 requests per minute per IP (in memory, per process). The IP is the direct connection address, so behind a reverse proxy or Cloud Run all visitors share one bucket until trusted-proxy handling is added. Every answer costs Azure usage, so consider cost and abuse before hosting it publicly.
## Behavior notes
- Documents: categories identity/academic/other; pdf, png, jpg, jpeg, docx; max 10 MB. Uploading the same filename overwrites the old file.
- Finance: one `portfolio.csv` per user (CSV, max 10 MB, header row required). Preview shows up to 200 rows. Sample columns: ticker, quantity, buy_price, current_price.
- Chat: `POST /api/chat` returns `{reply}`; currently echoes the message.

## Swap points
- ADLS: implement `Storage` in `backend/app/storage/` and return it from `get_storage` in `backend/app/storage/deps.py`.
- LLM and tools: replace the `respond` node in `backend/app/agent_chat/graph.py`. The route and UI do not change.
- User database: replace `backend/app/auth/store.py` with a real database. The JSON user store is for local/single-user use only.
- Real login (for example Entra ID): replace the signup/login routes and token handling in `backend/app/auth/`.

## Not included yet
ADLS integration, embeddings-based retrieval, an LLM for the logged-in chat, portfolio calculations, Azure deployment.
