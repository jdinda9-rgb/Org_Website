import { forwardRef, useState } from "react";
import { SendIcon } from "./chatIcons";

type Props = { disabled: boolean; onSend: (text: string) => void };

const ChatInput = forwardRef<HTMLTextAreaElement, Props>(function ChatInput({ disabled, onSend }, ref) {
  const [value, setValue] = useState("");
  const canSend = !disabled && value.trim().length > 0;

  function submit() {
    if (!canSend) return;
    onSend(value.trim());
    setValue("");
  }

  return (
    <div className="border-t border-gray-200 bg-white p-3">
      <div className="flex items-end gap-2">
        <textarea
          ref={ref}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              submit();
            }
          }}
          maxLength={1000}
          rows={1}
          placeholder="Ask a question…"
          aria-label="Your question"
          className="max-h-28 min-h-[40px] flex-1 resize-none rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
        />
        <button
          type="button"
          onClick={submit}
          disabled={!canSend}
          aria-label="Send message"
          className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-600 text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <SendIcon />
        </button>
      </div>
      <p className="mt-2 text-center text-xs text-gray-500">AI can make mistakes. Answers are based on my resume.</p>
    </div>
  );
});

export default ChatInput;
