# Build evidence (iteration 1)

Environment: Python 3.12.1; Node v26.15.1 (LTS tarball unpacked to /tmp, since Node was not installed; not part of the repo).
Note: pip/npm failed TLS verification with the default Python cert store, so installs used a CA bundle exported from the macOS keychain (`PIP_CERT=/tmp/ca.pem`, `npm install --cafile /tmp/ca.pem`). No global config changed.

| Command | Result |
|---|---|
| `python3 -m venv backend/.venv` | ok |
| `PIP_CERT=/tmp/ca.pem backend/.venv/bin/pip install -r backend/requirements.txt` | ok (fastapi 0.170.4, langgraph 1.3.6, argon2-cffi 25.1.0, PyJWT 2.15.1, httpx 0.29.0, pytest 9.2.0) |
| `cd backend && .venv/bin/python -m pytest -q` | 39 passed; no `data/` folder created in repo |
| `cd ui && npm install --cafile /tmp/ca.pem` | ok |
| `cd ui && npx tsc --noEmit` | exit 0, no errors |
| `cd ui && npm run build` (`tsc -b && vite build`) | ok, 50 modules, dist built |
| `bash -n run.sh` | ok |

Not run: dev servers together (run.sh) and the Vite proxy check; browser UI was not exercised manually.
