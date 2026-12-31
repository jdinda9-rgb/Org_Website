# Personal website: auth, documents, finance, echo chat (review)

The change adds a FastAPI backend (argon2 + JWT cookie auth, JSON user store, Storage interface with LocalStorage, documents, finance CSV, LangGraph echo chat) and a Vite/React/Tailwind UI, split by concern as the user asked. Evidence in build-evidence.md shows 39 backend tests passing, `tsc` clean, a successful `vite build`, and `bash -n run.sh`. The code matches the task's security and layering requirements. I did not re-run anything.

Watch for: the run.sh and Vite proxy path was not exercised end to end (possible, low risk); there is no test for an oversized finance upload (confirmed gap); the JSON user store re-reads the file on every authenticated request (confirmed, acceptable for local use).

**Verdict**: APPROVED

## High-level view

Auth uses argon2 hashes, an HS256 JWT in an HttpOnly, SameSite=Lax cookie with env-controlled Secure, a generic 401 for bad login, and a dummy-hash verify for unknown users. The user always comes from the cookie through `get_current_user`, and an unknown or deleted user is rejected even with a valid token.

All file access goes through `Storage`. Routes import only `Storage`, `StorageError` and `FileTooLarge`; they use no `os` or `pathlib` file calls. `LocalStorage` roots at `data/users/{username}`, resolves each key and checks containment. Filenames are sanitized before they reach storage, so traversal is blocked at two layers. Upload size is enforced while reading in 64 KB chunks, and the temp file is removed on failure.

Scope held: no ADLS, no LLM and no portfolio calculations. The swap points are marked in storage, graph and store. The UI redirects to /login on 401 for data calls, skips the redirect for auth calls, protects routes via `ProtectedRoute`, and covers every page the task lists.

<details>
<summary>Issues (4)</summary>

1. **Finance oversize path untested** (confirmed) — add a test that a CSV over 10 MB returns 413. The code path exists in `finance/routes.py`.
2. **Dev servers and Vite proxy not exercised** (possible) — run `./run.sh` once and load /login, then upload and chat, before relying on it.
3. **User file re-read per request** (confirmed) — `get_current_user` loads users.json on every call. Fine locally; fix when the store is swapped for a database.
4. **Finance upload buffers up to 10 MB in memory** (confirmed) — bounded by `read(MAX+1)`, so acceptable. Stream to storage first if the limit grows.

</details>

<details>
<summary>Details</summary>

## Finance upload buffers and bypasses the chunked save limit

`upload_portfolio` reads at most 10 MB + 1 bytes, rejects with 413 if over, parses, then saves from a BytesIO. The read is bounded, so the size limit is enforced while reading. The 413 branch has no test (documents has one). The Storage `save` max_bytes check is redundant here and harmless.

## Auth store read on every request

`get_current_user` calls `UserStore.get`, which parses users.json each time under a lock. This is correct, and it gives immediate revocation if a user is removed. It is O(users) per request, which suits the documented local single-user scope.

## Unverified runtime wiring

The evidence states that run.sh, the Vite proxy and the browser UI were not run. The proxy config (`/api` to :8000) and the client code read correctly, so the risk is low.

</details>

<details>
<summary>File map</summary>

backend/app/{core,auth,storage,documents,finance,agent_chat,main}: backend by concern. backend/tests: 39 tests. ui/src: api client, auth context, protected route, five pages. Root: README, run.sh, .env.example, .gitignore. Full diff: `git show 5a19729`.

</details>
