# Implementation Plan

Root = /Users/ja20521370/Documents/Org_Website. All commands run from Root unless noted.

## Environment findings
- Python 3.12.1 (/Library/Frameworks/Python.framework/Versions/3.12/bin/python3), pip 23.2.1, venv module works. Meets 3.11+.
- Node/npm: NOT installed (not found on PATH, ~/.nvm, /usr/local/bin, /opt/homebrew/bin). Node 18+ is required for ui/.
- Repo is empty (no docs). Only .DS_Store is untracked; ignore it in .gitignore.

## Decisions
- Sync (`def`) route handlers + FastAPI TestClient: simple, no async-file dependencies. Uploads are read in 64 KB chunks from `UploadFile.file` and aborted once the total exceeds 10 MB (413). Content-Length is not trusted.
- JWT via PyJWT (HS256), 8h expiry, claim `sub` = username. Cookie name `session`.
- Config is read lazily via `get_settings()` (no import-time caching, except the generated dev secret) so tests can set `DATA_DIR`/`JWT_SECRET` per test with monkeypatch. App is built by `create_app()`; `app = create_app()` in main.py.
- Storage keys are relative POSIX paths (e.g. `documents/identity/aadhar.pdf`). LocalStorage resolves `data_dir/users/{username}/{key}` and checks `resolved.is_relative_to(user_root.resolve())`. Raises `StorageError` for invalid keys, `FileNotFoundError` for missing, `FileTooLarge` for oversize.
- Username keeps typed case; uniqueness is case-insensitive (compare `.lower()`). The storage folder name is the stored username (regex-safe).
- Filename sanitizer: basename only, replace anything outside `[A-Za-z0-9._-]` with `_`, strip leading dots, max 100 chars, extension lowercased and checked against allowlist; empty result -> 400. Duplicate names overwrite (documented in README).
- Env loading: no python-dotenv. run.sh exports `.env` if present (`set -a; . ./.env; set +a`); README says the same for manual runs.
- Node missing: coder tries `brew install node` (only if brew exists); otherwise writes all ui/ files and records the UI build as UNVERIFIED in verification.md. Never claim UI verification without running it. Backend work is independent and fully verifiable.

## Endpoint contracts
- GET /api/health -> 200 `{"status":"ok"}` (no auth)
- POST /api/auth/signup `{username,password}` -> 201 `{username}` + sets cookie; 422 invalid username/password; 409 `{"detail":"Username already taken"}`
- POST /api/auth/login `{username,password}` -> 200 `{username}` + cookie; 401 `{"detail":"Invalid username or password"}` for both unknown user and wrong password (verify against a dummy hash for unknown users)
- POST /api/auth/logout -> 204, clears cookie
- GET /api/auth/me -> 200 `{username}`; 401 without or with invalid cookie
- GET /api/documents -> 200 `{"identity":[{filename,size}],"academic":[],"other":[]}`
- POST /api/documents multipart `category`, `file` -> 201 `{category, filename, size}`; 400 bad category or filename; 415 disallowed type; 413 > 10 MB
- GET /api/documents/{category}/{filename} -> StreamingResponse, `Content-Disposition: attachment`; 404 missing; 400 invalid category/traversal
- PUT /api/finance/portfolio multipart `file` -> 200 `{rows, columns}`; 415 non-.csv; 413 too large; 422 unparsable/empty/no header
- GET /api/finance/portfolio -> `text/csv` attachment `portfolio.csv`; 404 if none
- GET /api/finance/portfolio/preview -> `{"headers":[...],"rows":[[...]],"truncated":bool}`, max 200 rows; 404 if none
- POST /api/chat `{message}` -> `{reply}`; message stripped, min length 1, max 4000 -> else 422; 401 without login. Reply format: `Echo: {message}`.
All routes except health, signup, login require the cookie via `get_current_user`.

## Steps

- [ ] 1. Repo scaffolding and dependencies.
      Create root and backend scaffolding files. .gitignore (data/, .env, backend/.venv, node_modules, dist, __pycache__, .pytest_cache, .DS_Store, *.pyc), .env.example (JWT_SECRET=, COOKIE_SECURE=false, DATA_DIR=./data, LOG_LEVEL=INFO), backend/requirements.txt (fastapi, uvicorn[standard], python-multipart, argon2-cffi, PyJWT, langgraph, pytest, httpx), backend/sample/portfolio.csv (header ticker,quantity,buy_price,current_price + ~5 rows).
      Files: .gitignore, .env.example, backend/requirements.txt, backend/sample/portfolio.csv
      Verify: `python3 -m venv backend/.venv && backend/.venv/bin/pip install -r backend/requirements.txt` succeeds; `backend/.venv/bin/python -c "import fastapi,langgraph,argon2,jwt,httpx"` exits 0. Then set `>=` lower bounds in requirements.txt to the installed versions (`pip freeze`).

- [ ] 2. Core config and storage (depends on 1).
      backend/app/core/config.py: `Settings` dataclass {jwt_secret, cookie_secure, data_dir: Path, jwt_expire_minutes=480}; `get_settings()` reads env. If JWT_SECRET is missing, generate `secrets.token_urlsafe(32)` once per process and `logging.warning` (never log the secret). `DATA_DIR` default resolves to repo-root `data/`. backend/app/core/logging.py: `setup_logging()`.
      backend/app/storage/base.py: `Storage` ABC with `list(prefix) -> list[StoredFile(name,size)]`, `save(key, stream: BinaryIO, max_bytes) -> int`, `read(key) -> Iterator[bytes]`, `exists(key) -> bool`; exceptions `StorageError`, `FileTooLarge`.
      backend/app/storage/local.py: `LocalStorage(data_dir, username)` (atomic save via temp file + `os.replace`, chunked read, containment check). Comment block marking the ADLS swap point (implement Storage with azure-storage-file-datalake and change `get_storage`). Do not implement ADLS.
      backend/app/storage/deps.py: `get_storage(user=Depends(get_current_user)) -> Storage` (kept in deps.py to avoid a circular import).
      Files: backend/app/__init__.py, backend/app/{core,storage,auth,documents,finance,agent_chat}/__init__.py, core/config.py, core/logging.py, storage/base.py, storage/local.py, storage/deps.py
      Verify: `cd backend && .venv/bin/python -c "import app.core.config, app.storage.local"` exits 0 (behavior is covered by step 6 tests).

- [ ] 3. Auth (depends on 2).
      backend/app/auth/store.py: `UserStore(path)` with `get(username)`, `create(username, password_hash)` raising `UserExists`; threading.Lock + atomic write (temp file in same dir + `os.replace`). JSON shape `{"users":{"<lowercase>":{"username","password_hash","created_at"}}}`. Comment: replace with a real DB here.
      backend/app/auth/security.py: argon2 `PasswordHasher` hash/verify; `create_token`, `decode_token -> username|None`; `set_session_cookie(response)` (httponly, samesite="lax", secure from settings, max_age, path "/"), `clear_session_cookie`.
      backend/app/auth/schemas.py: signup model (username regex `^[A-Za-z0-9_-]{3,32}$`, password 8..128), login model (non-empty strings).
      backend/app/auth/deps.py: `get_current_user` reads the cookie, 401 "Not authenticated" on missing/invalid/unknown user.
      backend/app/auth/routes.py: router `/api/auth` with signup, login, logout, me. Never log passwords.
      Files: backend/app/auth/{store,security,schemas,deps,routes}.py
      Verify: `cd backend && .venv/bin/python -c "import app.auth.routes"` exits 0 (behavior is covered by step 6 tests).

- [ ] 4. Documents, finance, chat routers (depends on 3).
      backend/app/documents/service.py (category allowlist, filename sanitizer, extension check) + routes.py (list, upload with 10 MB limit via `Storage.save(max_bytes)` -> 413, streamed download via `StreamingResponse`; key `documents/{category}/{name}`).
      backend/app/finance/routes.py: PUT/GET/preview; validation: decode utf-8-sig, `csv.reader`, non-empty header row with non-blank cells, stored at `finance/portfolio.csv`, preview capped at 200 rows, no calculations.
      backend/app/agent_chat/graph.py: `ChatState(TypedDict){message, reply}`; one node `respond` returning `Echo: {message}`; graph compiled once; `run_chat(username, message) -> str`. Comment saying the LLM (Foundry endpoint) and tools replace the `respond` node without touching the route or UI. backend/app/agent_chat/routes.py: POST /api/chat only calls `run_chat`.
      Routes use only the `Storage` dependency; no `os`/`pathlib` file access in routes.
      Files: backend/app/documents/{service,routes}.py, backend/app/finance/routes.py, backend/app/agent_chat/{graph,routes}.py
      Verify: `cd backend && .venv/bin/python -c "import app.documents.routes, app.finance.routes, app.agent_chat.graph"` exits 0.

- [ ] 5. App wiring (depends on 4).
      backend/app/main.py: `create_app()` calls `setup_logging()`, includes the four routers, defines GET /api/health; `app = create_app()`.
      Files: backend/app/main.py
      Verify: run `cd backend && .venv/bin/uvicorn app.main:app --port 8000` in the background (control_bash_process), `curl -s localhost:8000/api/health` returns `{"status":"ok"}`, then stop the server.

- [ ] 6. Backend tests (depends on 5).
      backend/pytest.ini (`pythonpath = .`, `testpaths = tests`). backend/tests/conftest.py: fixture sets `DATA_DIR` to `tmp_path` and `JWT_SECRET` to a test value via monkeypatch, builds a fresh app with `create_app()`, yields `TestClient`; fixtures `alice` (signed-up client) and `bob` (second client with its own cookie jar).
      Tests:
      - test_health.py: 200.
      - test_auth.py: signup sets HttpOnly SameSite=lax cookie; duplicate username 409 (incl. case variant); wrong password 401 and unknown user 401 with identical message; me without cookie 401; me with cookie 200; logout then me 401; invalid username / short password 422; data/users.json contains `$argon2` and not the plaintext password.
      - test_documents.py: upload/list/download round trip (bytes equal); 401 on all three routes; traversal attempts (`../`, `..%2f`, absolute) rejected and nothing written outside the user root; bad category 400; disallowed extension 415; >10 MB 413; bob cannot list or download alice's file.
      - test_finance.py: round trip + preview headers/rows; 404 on GET and preview before upload; invalid/empty CSV 422; non-.csv 415; 401.
      - test_chat.py: echo; empty and whitespace 422; 401.
      - test_storage.py: LocalStorage rejects `../x` and absolute keys.
      Files: backend/pytest.ini, backend/tests/{conftest,test_health,test_auth,test_documents,test_finance,test_chat,test_storage}.py
      Verify: `cd backend && .venv/bin/python -m pytest -q` — all pass; `ls data` at repo root shows no files created by tests.

- [ ] 7. Frontend (depends on API contracts above; do after 6). Run `which node` first. If missing and `brew` exists, try `brew install node`. If Node cannot be installed, still write all files and mark UI build UNVERIFIED.
      ui/package.json (react, react-dom, react-router-dom, vite, @vitejs/plugin-react, typescript, @types/react, @types/react-dom, tailwindcss@3, postcss, autoprefixer; scripts dev, build = `tsc -b && vite build`, preview), ui/vite.config.ts (port 5173, proxy `/api` -> `http://localhost:8000`), ui/tsconfig.json, ui/index.html, ui/tailwind.config.js, ui/postcss.config.js, ui/src/index.css, ui/src/main.tsx, ui/src/App.tsx (routes /login, /signup, /documents, /finance, /chat; `/` redirects to /documents).
      ui/src/api/client.ts: `request()` with `credentials: 'include'`; on 401 outside auth calls redirects to /login; throws `ApiError{status,message}` from `detail`. ui/src/api/{auth,documents,finance,chat}.ts typed wrappers; chat returns only `reply`.
      ui/src/auth/AuthContext.tsx (calls /me on load; login/signup/logout) and ProtectedRoute.tsx.
      ui/src/components/{Layout,NavBar,ErrorMessage}.tsx; ui/src/pages/{LoginPage,SignupPage,DocumentsPage,FinancePage,ChatPage}.tsx per requirement 6 (grouped documents with download links, upload form + refresh and error display; finance upload, download, table preview, empty state, error; chat list, input, sending state, clear).
      Files: everything under ui/ listed above
      Verify: `cd ui && npm install && npm run build` succeeds. With the backend running, `npm run dev` and `curl -s localhost:5173/api/health` returns `{"status":"ok"}` through the proxy.

- [ ] 8. Run script and README (depends on 5, 7).
      run.sh (executable): loads `.env` if present, creates backend/.venv and installs requirements if missing, runs `npm install` if ui/node_modules is missing, starts uvicorn on :8000 (`--reload`) and `npm run dev` in ui/, `trap` kills both on exit. README.md: prerequisites (Python 3.11+, Node 18+), setup, env var table, run both servers manually and via run.sh, test command, folder map, "Swap points" (ADLS -> backend/app/storage/, LLM and tools -> backend/app/agent_chat/graph.py, user DB -> backend/app/auth/store.py, Entra ID / real login later), a statement that the JSON user store is for local/single-user use only, and the out-of-scope list.
      Files: run.sh, README.md
      Verify: `bash -n run.sh` exits 0; follow the README backend commands from a clean shell and confirm `/api/health` responds.

- [ ] 9. End-to-end smoke and verification record (depends on 8).
      With both servers up (or backend only if Node is unavailable), use curl with a cookie jar: signup, me, PUT backend/sample/portfolio.csv to /api/finance/portfolio, preview, upload a small PDF to /api/documents and download it, chat echo, logout then me -> 401. Confirm `git status` shows no data/, .env, .venv, node_modules. Write results to .agents/tasks/verification.md, marking UI parts UNVERIFIED if Node is unavailable. Do not push; commit only if the user asks.
      Files: .agents/tasks/verification.md
      Verify: `cd backend && .venv/bin/python -m pytest -q` passes; smoke status codes match the contracts above.
