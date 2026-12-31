from fastapi import FastAPI

from app.agent_chat.routes import router as chat_router
from app.auth.routes import router as auth_router
from app.core.certs import maybe_inject_system_certs
from app.core.config import get_settings
from app.core.logging import setup_logging
from app.documents.routes import router as documents_router
from app.finance.routes import router as finance_router
from app.profile_chat.ratelimit import RateLimiter
from app.profile_chat.routes import router as profile_chat_router


def create_app() -> FastAPI:
    setup_logging()
    maybe_inject_system_certs(get_settings())
    app = FastAPI(title="Personal Website")
    app.include_router(auth_router)
    app.include_router(documents_router)
    app.include_router(finance_router)
    app.include_router(chat_router)
    app.include_router(profile_chat_router)
    app.state.profile_chat_limiter = RateLimiter(limit=10, window=60)

    @app.get("/api/health")
    def health():
        return {"status": "ok"}

    return app


app = create_app()
