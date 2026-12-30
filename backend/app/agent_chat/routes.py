from fastapi import APIRouter, Depends
from pydantic import BaseModel, StringConstraints
from typing import Annotated

from app.auth.deps import get_current_user

from .graph import run_chat

router = APIRouter(prefix="/api", tags=["chat"])


class ChatRequest(BaseModel):
    message: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=4000)]


class ChatResponse(BaseModel):
    reply: str


@router.post("/chat", response_model=ChatResponse)
def chat(body: ChatRequest, username: str = Depends(get_current_user)):
    return ChatResponse(reply=run_chat(username, body.message))
