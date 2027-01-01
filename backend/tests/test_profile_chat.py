from pathlib import Path
from typing import Any

import pytest
from fastapi.testclient import TestClient
from langchain_core.language_models.chat_models import BaseChatModel
from langchain_core.messages import AIMessage, ToolMessage
from langchain_core.outputs import ChatGeneration, ChatResult

from app.core.config import Settings
from app.main import create_app
from app.profile_chat.agent import azure_v1_base_url, build_agent, build_default_model, run_agent
from app.profile_chat.knowledge import KeywordRetriever, split_into_chunks
from app.profile_chat.routes import get_agent_runner

RESUME = """SUMMARY
Jaydev is a Data & AI Architect with 11+ years of experience building cloud data platforms.

EXPERIENCE
Resolution Life - Lead data engineer building lakehouse pipelines on Azure Databricks.

CERTIFICATIONS
Microsoft Certified: Azure Fundamentals (AZ-900), Azure Data Engineer (DP-203).

PROJECTS
Customer churn model and a portfolio analytics dashboard.
"""


class FakeModel(BaseChatModel):
    script: list[Any]
    calls: int = 0

    @property
    def _llm_type(self) -> str:
        return "fake"

    def bind_tools(self, tools, **kwargs):
        return self

    def _generate(self, messages, stop=None, run_manager=None, **kwargs):
        msg = self.script[min(self.calls, len(self.script) - 1)]
        self.calls += 1
        return ChatResult(generations=[ChatGeneration(message=msg)])


def _override(app, fn):
    app.dependency_overrides[get_agent_runner] = lambda: fn


@pytest.fixture
def app(data_dir):
    return create_app()


@pytest.fixture
def pc(app):
    _override(app, lambda m, h: "canned")
    with TestClient(app) as c:
        yield c


def test_public_access_without_cookie(pc):
    r = pc.post("/api/profile-chat", json={"message": "hi"})
    assert r.status_code == 200
    assert r.json() == {"reply": "canned"}


@pytest.mark.parametrize("msg", ["", "   ", "x" * 1001])
def test_bad_message_422(pc, msg):
    assert pc.post("/api/profile-chat", json={"message": msg}).status_code == 422


def test_history_validation_422(pc):
    ok = {"role": "user", "content": "a"}
    assert pc.post("/api/profile-chat", json={"message": "hi", "history": [{"role": "system", "content": "a"}]}).status_code == 422
    assert pc.post("/api/profile-chat", json={"message": "hi", "history": [ok] * 11}).status_code == 422
    assert pc.post("/api/profile-chat", json={"message": "hi", "history": [{"role": "user", "content": "x" * 2001}]}).status_code == 422
    assert pc.post("/api/profile-chat", json={"message": "hi", "history": [ok] * 10}).status_code == 200


@pytest.mark.parametrize("endpoint,key", [(None, None), ("https://x.openai.azure.com", None), (None, "dummy")])
def test_missing_azure_config_503(data_dir, monkeypatch, endpoint, key):
    for name, value in (("AZURE_OPENAI_ENDPOINT", endpoint), ("AZURE_OPENAI_API_KEY", key)):
        if value is None:
            monkeypatch.delenv(name, raising=False)
        else:
            monkeypatch.setenv(name, value)
    with TestClient(create_app()) as c:
        r = c.post("/api/profile-chat", json={"message": "hi"})
    assert r.status_code == 503
    assert "configured" in r.json()["detail"]


@pytest.mark.parametrize(
    "endpoint",
    [
        "https://myres.openai.azure.com",
        "https://myres.openai.azure.com/",
        "https://myres.openai.azure.com/openai/v1",
        "https://myres.openai.azure.com/openai/v1/",
        "https://myres.openai.azure.com/openai/deployments/gpt-6-luna/chat/completions?api-version=2025-04-01-preview",
    ],
)
def test_azure_v1_base_url(endpoint):
    assert azure_v1_base_url(endpoint) == "https://myres.openai.azure.com/openai/v1/"


def test_default_model_targets_azure_deployment():
    s = Settings(
        jwt_secret="x",
        cookie_secure=False,
        data_dir=Path("."),
        azure_openai_endpoint="https://myres.services.ai.azure.com",
        azure_openai_api_key="dummy",
        azure_openai_deployment="my-luna",
    )
    m = build_default_model(s)
    assert m.model_name == "my-luna"
    assert str(m.openai_api_base).rstrip("/") == "https://myres.services.ai.azure.com/openai/v1"


def test_missing_resume_503(data_dir, monkeypatch):
    monkeypatch.setenv("AZURE_OPENAI_ENDPOINT", "https://x.openai.azure.com")
    monkeypatch.setenv("AZURE_OPENAI_API_KEY", "dummy")
    monkeypatch.setenv("PROFILE_RESUME_PATH", str(data_dir / "nope.pdf"))
    with TestClient(create_app()) as c:
        r = c.post("/api/profile-chat", json={"message": "hi"})
    assert r.status_code == 503
    assert "resume" in r.json()["detail"]


def test_llm_exception_502(app):
    def boom(m, h):
        raise RuntimeError("secret")

    _override(app, boom)
    with TestClient(app) as c:
        r = c.post("/api/profile-chat", json={"message": "hi"})
    assert r.status_code == 502
    assert "secret" not in r.text


def test_rate_limit_429(pc):
    for _ in range(10):
        assert pc.post("/api/profile-chat", json={"message": "hi"}).status_code == 200
    assert pc.post("/api/profile-chat", json={"message": "hi"}).status_code == 429


def test_retriever_finds_years_chunk():
    chunks = split_into_chunks(RESUME)
    assert all(len(c.text) <= 800 for c in chunks)
    hits = KeywordRetriever(chunks).search("years of experience")
    assert hits and "11+ years" in hits[0].text
    certs = KeywordRetriever(chunks).search("certifications")
    assert "AZ-900" in certs[0].text
    assert KeywordRetriever(chunks).search("") == []


def test_chunk_size_bounds_for_long_text():
    chunks = split_into_chunks("word " * 1000)
    assert len(chunks) > 1
    assert all(len(c.text) <= 800 for c in chunks)


def test_agent_with_fake_model_uses_tool():
    retriever = KeywordRetriever(split_into_chunks(RESUME))
    model = FakeModel(
        script=[
            AIMessage(content="", tool_calls=[{"name": "search_resume", "args": {"query": "years of experience"}, "id": "1"}]),
            AIMessage(content="About 11 years."),
        ]
    )
    agent = build_agent(model, retriever)
    result = agent.invoke({"messages": [("user", "How many years?")]})
    tool_msgs = [m for m in result["messages"] if isinstance(m, ToolMessage)]
    assert tool_msgs and "11+ years" in tool_msgs[0].content
    model.calls = 0
    assert run_agent(agent, "How many years?", [{"role": "user", "content": "hi"}]) == "About 11 years."


def test_agent_recursion_limit_returns_fallback():
    retriever = KeywordRetriever(split_into_chunks(RESUME))
    loop = AIMessage(content="", tool_calls=[{"name": "search_resume", "args": {"query": "x"}, "id": "1"}])
    agent = build_agent(FakeModel(script=[loop]), retriever)
    assert "couldn't find" in run_agent(agent, "loop", [])


def test_logged_in_chat_still_requires_login(client):
    assert client.post("/api/chat", json={"message": "hi"}).status_code == 401
