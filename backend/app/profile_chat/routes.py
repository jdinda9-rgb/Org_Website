import logging
from typing import Annotated, Callable, Literal

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, Field, StringConstraints

from app.core.config import get_settings

from .agent import build_agent, build_default_model, run_agent
from .knowledge import ResumeUnavailable, get_retriever

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api", tags=["profile-chat"])


class HistoryItem(BaseModel):
    role: Literal["user", "assistant"]
    content: Annotated[str, StringConstraints(min_length=1, max_length=2000)]


class ProfileChatRequest(BaseModel):
    message: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=1000)]
    history: list[HistoryItem] = Field(default_factory=list, max_length=10)


class ProfileChatResponse(BaseModel):
    reply: str


def rate_limit(request: Request) -> None:
    host = request.client.host if request.client else "unknown"
    if not request.app.state.profile_chat_limiter.check(host):
        raise HTTPException(429, "Too many questions. Please wait a minute and try again.")


def get_agent_runner() -> Callable[[str, list[dict]], str]:
    settings = get_settings()
    if not (settings.azure_openai_endpoint and settings.azure_openai_api_key):
        raise HTTPException(503, "The assistant isn't configured yet. Please try again later.")
    try:
        retriever = get_retriever(settings)
    except ResumeUnavailable as e:
        raise HTTPException(503, "The resume isn't available right now.") from e

    def runner(message: str, history: list[dict]) -> str:
        agent = build_agent(build_default_model(settings), retriever)
        return run_agent(agent, message, history)

    return runner


@router.post("/profile-chat", response_model=ProfileChatResponse)
def profile_chat(
    body: ProfileChatRequest,
    _: None = Depends(rate_limit),
    runner: Callable = Depends(get_agent_runner),
):
    try:
        reply = runner(body.message, [h.model_dump() for h in body.history])
    except Exception as e:
        logger.error("profile chat failed: %s", type(e).__name__)
        raise HTTPException(502, "The assistant had trouble answering. Please try again.") from e
    return ProfileChatResponse(reply=reply)
