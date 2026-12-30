from typing import TypedDict

from langgraph.graph import END, START, StateGraph


class ChatState(TypedDict):
    message: str
    reply: str


def respond(state: ChatState) -> dict:
    # LLM SWAP POINT: replace this node (or add nodes/tools/conditional edges) to call
    # the LLM (Foundry endpoint). The route and UI only depend on run_chat() -> str.
    return {"reply": f"Echo: {state['message']}"}


def _build():
    g = StateGraph(ChatState)
    g.add_node("respond", respond)
    g.add_edge(START, "respond")
    g.add_edge("respond", END)
    return g.compile()


_graph = _build()


def run_chat(username: str, message: str) -> str:
    result = _graph.invoke({"message": message, "reply": ""})
    return result["reply"]
