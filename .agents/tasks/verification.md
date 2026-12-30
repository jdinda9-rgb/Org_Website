# Verification

## Verified (real execution)
- `pytest`: 39 passed (backend/.venv).
- `ui`: `npm install`, `npx tsc --noEmit`, `npm run build` all succeeded.
- curl end-to-end through the Vite proxy (http://localhost:5173/api), servers started by the orchestrator:
  - health 200; signup 201; login 200 (cookie jar); /me 200
  - PDF upload as identity 201; list shows it; download 200, bytes identical (cmp)
  - backend/sample/portfolio.csv upload to finance 200 (5 rows, 4 cols); preview 200 with headers and rows; download 200, identical to the source file
  - chat: `{"reply":"Echo: hello"}`
  - logout 204; /me afterwards 401
  - Vite serves index 200
- Cleanup: test user and files removed (data/ did not exist before, so it was deleted entirely).

## Not verified
- Browser UI (signup -> login -> Documents -> Finance -> Chat -> logout, and the redirect to login when unauthenticated). No browser tooling was available.
- Rejection paths over live HTTP (bad file type, oversize, traversal): covered by pytest only.
- Cookie `Secure` behaviour over HTTPS; production build served by a real web server.

## Known gaps
- JSON user store is for local, single-user use only.
- Chat is an echo node; no LLM, no streaming.
- No ADLS integration (LocalStorage only); no frontend tests.
