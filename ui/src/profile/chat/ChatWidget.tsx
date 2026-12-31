import { useEffect, useRef, useState } from "react";
import { ApiError } from "../../api/client";
import { sendProfileChat, type ChatTurn } from "../../api/profileChat";
import ChatInput from "./ChatInput";
import { ChatIcon, CloseIcon } from "./chatIcons";
import { ErrorBubble, MessageBubble, TypingIndicator, type Message } from "./MessageBubble";

const STORAGE_KEY = "profile-chat-v1";
const MAX_HISTORY = 10;
const MAX_TURN_CHARS = 2000;
const GREETING = "Hi! I'm an AI assistant for Jaydev. Ask me about his experience, skills, projects or certifications.";
const SUGGESTIONS = [
  "How many years of experience does Jaydev have?",
  "What are his key skills?",
  "Tell me about his recent projects",
  "What certifications does he hold?",
];

function loadMessages(): Message[] {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Message[];
    return Array.isArray(parsed)
      ? parsed.filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
      : [];
  } catch {
    return [];
  }
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>(loadMessages);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const nextId = useRef(messages.reduce((n, m) => Math.max(n, m.id), 0) + 1);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch {
      /* storage unavailable */
    }
  }, [messages]);

  const restoreFocus = useRef(false);

  useEffect(() => {
    if (open) inputRef.current?.focus();
    else if (restoreFocus.current) {
      restoreFocus.current = false;
      launcherRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    endRef.current?.scrollIntoView?.({ block: "end" });
  }, [messages, loading, error, open]);

  function close() {
    restoreFocus.current = true;
    setOpen(false);
  }

  const epoch = useRef(0);

  async function ask(text: string, history: Message[]) {
    const mine = epoch.current;
    setError(null);
    setLoading(true);
    const turns: ChatTurn[] = history.slice(-MAX_HISTORY).map(({ role, content }) => ({ role, content: content.slice(0, MAX_TURN_CHARS) }));
    try {
      const { reply } = await sendProfileChat(text, turns);
      if (mine !== epoch.current) return;
      setMessages((m) => [...m, { id: nextId.current++, role: "assistant", content: reply }]);
    } catch (e) {
      if (mine !== epoch.current) return;
      setError(e instanceof ApiError ? e.message : "Something went wrong. Please try again.");
    } finally {
      if (mine === epoch.current) setLoading(false);
    }
  }

  function send(text: string) {
    if (loading) return;
    const history = messages;
    setMessages([...history, { id: nextId.current++, role: "user", content: text }]);
    void ask(text, history);
  }

  function retry() {
    if (loading) return;
    const last = messages[messages.length - 1];
    if (!last || last.role !== "user") return;
    void ask(last.content, messages.slice(0, -1));
  }

  function clear() {
    epoch.current++;
    setLoading(false);
    setMessages([]);
    setError(null);
    inputRef.current?.focus();
  }

  return (
    <>
      {!open && (
        <button
          ref={launcherRef}
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open chat: Ask about Jaydev"
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-gradient-to-r from-brand-600 to-accent-600 p-4 text-white shadow-lg hover:from-brand-700 hover:to-accent-700 focus:outline-none focus:ring-2 focus:ring-brand-600 focus:ring-offset-2 sm:px-5 sm:py-3"
        >
          <ChatIcon />
          <span className="hidden text-sm font-medium sm:inline">Ask about Jaydev</span>
        </button>
      )}
      {open && (
        <div
          role="dialog"
          aria-label="Ask about Jaydev chat"
          onKeyDown={(e) => {
            if (e.key === "Escape") close();
          }}
          className="fixed inset-x-0 bottom-0 z-50 flex h-[80vh] flex-col overflow-hidden rounded-t-2xl bg-gray-50 shadow-2xl sm:bottom-5 sm:left-auto sm:right-5 sm:h-[520px] sm:w-[360px] sm:rounded-2xl"
        >
          <div className="flex items-center justify-between bg-gradient-to-r from-brand-700 to-accent-700 px-4 py-3 text-white">
            <div>
              <h2 className="text-base font-semibold">Ask about Jaydev</h2>
              <p className="text-xs text-white/80">AI assistant · answers from my resume</p>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={clear} aria-label="Clear chat" className="rounded px-2 py-1 text-xs hover:bg-white/20">
                Clear
              </button>
              <button type="button" onClick={close} aria-label="Close chat" className="rounded p-1 hover:bg-white/20">
                <CloseIcon />
              </button>
            </div>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto p-3" aria-live="polite">
            <MessageBubble message={{ id: 0, role: "assistant", content: GREETING }} />
            {messages.length === 0 && (
              <div className="flex flex-wrap gap-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => send(s)}
                    className="rounded-full border border-brand-600 bg-white px-3 py-1 text-left text-xs text-brand-700 hover:bg-brand-50"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
            {messages.map((m) => (
              <MessageBubble key={m.id} message={m} />
            ))}
            {loading && <TypingIndicator />}
            {error && !loading && <ErrorBubble text={error} onRetry={retry} />}
            <div ref={endRef} />
          </div>
          <ChatInput ref={inputRef} disabled={loading} onSend={send} />
        </div>
      )}
    </>
  );
}
