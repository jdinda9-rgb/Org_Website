import { useState, type FormEvent } from "react";
import { sendMessage } from "../api/chat";
import ErrorMessage from "../components/ErrorMessage";

interface Msg {
  role: "user" | "bot";
  text: string;
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function send(e: FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || sending) return;
    setError(null);
    setInput("");
    setMessages((m) => [...m, { role: "user", text }]);
    setSending(true);
    try {
      const reply = await sendMessage(text);
      setMessages((m) => [...m, { role: "bot", text: reply }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send message");
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Chat</h1>
        <button className="rounded border px-2 py-1 text-sm hover:bg-gray-100" onClick={() => { setMessages([]); setError(null); }}>
          Clear
        </button>
      </div>
      <div className="min-h-[300px] space-y-2 rounded border bg-white p-3">
        {messages.length === 0 && <p className="text-sm text-gray-500">No messages yet.</p>}
        {messages.map((m, i) => (
          <div key={i} className={m.role === "user" ? "text-right" : "text-left"}>
            <span className={`inline-block rounded px-3 py-1 text-sm ${m.role === "user" ? "bg-gray-900 text-white" : "bg-gray-100"}`}>
              {m.text}
            </span>
          </div>
        ))}
        {sending && <p className="text-sm text-gray-500">Thinking...</p>}
      </div>
      <ErrorMessage message={error} />
      <form onSubmit={send} className="flex gap-2">
        <input
          className="flex-1 rounded border px-3 py-2"
          placeholder="Type a message"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={4000}
        />
        <button className="rounded bg-gray-900 px-4 py-2 text-white disabled:opacity-50" disabled={sending || !input.trim()}>
          Send
        </button>
      </form>
    </>
  );
}
