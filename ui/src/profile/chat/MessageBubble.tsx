export type Message = { id: number; role: "user" | "assistant"; content: string };

export function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === "user";
  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-3 py-2 text-sm ${
          isUser ? "rounded-br-sm bg-brand-600 text-white" : "rounded-bl-sm border border-gray-200 bg-white text-gray-800"
        }`}
      >
        {message.content}
      </div>
    </div>
  );
}

export function TypingIndicator() {
  return (
    <div className="flex justify-start" role="status" aria-label="Assistant is typing">
      <div className="flex gap-1 rounded-2xl rounded-bl-sm border border-gray-200 bg-white px-3 py-3">
        {[0, 150, 300].map((d) => (
          <span key={d} className="h-2 w-2 animate-bounce rounded-full bg-gray-400" style={{ animationDelay: `${d}ms` }} />
        ))}
      </div>
    </div>
  );
}

export function ErrorBubble({ text, onRetry }: { text: string; onRetry: () => void }) {
  return (
    <div className="flex justify-start" role="alert">
      <div className="max-w-[85%] rounded-2xl rounded-bl-sm border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
        <p>{text}</p>
        <button type="button" onClick={onRetry} className="mt-1 font-medium underline" aria-label="Retry sending the last message">
          Retry
        </button>
      </div>
    </div>
  );
}
