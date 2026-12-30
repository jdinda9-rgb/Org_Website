from fastapi import FastAPI

from app.agent_chat.routes import router as chat_router
from app.auth.routes import router as auth_router
from app.core.logging import setup_logging
from app.documents.routes import router as documents_router
from app.finance.routes import router as finance_router


def create_app() -> FastAPI:
    setup_logging()
    app = FastAPI(title="Personal Website")
    app.include_router(auth_router)
    app.include_router(documents_router)
    app.include_router(finance_router)
    app.include_router(chat_router)

    @app.get("/api/health")
    def health():
        return {"status": "ok"}

    return app


app = create_app()
