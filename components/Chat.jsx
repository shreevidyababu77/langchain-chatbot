"use client";
import { useEffect, useRef, useState } from "react";
import MessageBubble from "./MessageBubble";

const SUGGESTIONS = [
  "Explain how a transistor works in simple terms",
  "Write a C program to reverse a linked list",
  "What caused the fall of the Roman Empire?",
  "Give me a 3-day study plan for data structures",
];

const uid = () => Math.random().toString(36).slice(2, 10);

export default function Chat() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);
  const abortRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Auto-grow the textarea
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 200) + "px";
  }, [input]);

  async function send(text) {
    const content = text.trim();
    if (!content || loading) return;

    const userMsg = { id: uid(), role: "user", content };
    const history = [...messages, userMsg];
    const botId = uid();
    setMessages([...history, { id: botId, role: "assistant", content: "" }]);
    setInput("");
    setLoading(true);

    const update = (patch) =>
      setMessages((prev) => prev.map((m) => (m.id === botId ? { ...m, ...patch } : m)));

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
        signal: controller.signal,
      });

      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `Server error (${res.status})`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let full = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        full += decoder.decode(value, { stream: true });
        const errIdx = full.indexOf("[[ERROR]]");
        if (errIdx !== -1) throw new Error(full.slice(errIdx + 9).trim());
        update({ content: full });
      }
      if (!full.trim()) throw new Error("The model returned an empty response.");
    } catch (err) {
      if (err.name === "AbortError") {
        setMessages((prev) =>
          prev.map((m) => (m.id === botId && !m.content ? { ...m, content: "_Stopped._" } : m))
        );
      } else {
        const msg = err instanceof Error ? err.message : "Something went wrong.";
        update({ content: msg.includes("fetch") ? "Network error — check your connection." : msg, error: true });
      }
    } finally {
      setLoading(false);
      abortRef.current = null;
      inputRef.current?.focus();
    }
  }

  function retry() {
    // Drop the failed reply and resend the last user message
    const lastUserIdx = messages.map((m) => m.role).lastIndexOf("user");
    if (lastUserIdx === -1) return;
    const lastUser = messages[lastUserIdx];
    setMessages(messages.slice(0, lastUserIdx));
    setTimeout(() => send(lastUser.content), 0);
  }

  const lastMsg = messages[messages.length - 1];
  const showTyping = loading && lastMsg?.role === "assistant" && !lastMsg.content;

  return (
    <div className="flex h-dvh flex-col">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-zinc-200 bg-white/80 px-4 py-3 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/80">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 font-bold text-white">
            N
          </div>
          <div>
            <h1 className="text-base font-semibold leading-tight">Nova</h1>
            <p className="text-xs text-zinc-500">LangChain.js · Groq · GPT-OSS 120B</p>
          </div>
        </div>
        <button
          onClick={() => { abortRef.current?.abort(); setMessages([]); }}
          disabled={messages.length === 0}
          className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm hover:bg-zinc-100 disabled:opacity-40 dark:border-zinc-700 dark:hover:bg-zinc-800"
        >
          New chat
        </button>
      </header>

      {/* Messages */}
      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto flex max-w-3xl flex-col gap-5 px-4 py-6">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center pt-12 text-center sm:pt-20">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-2xl font-bold text-white shadow-lg">
                N
              </div>
              <h2 className="text-2xl font-semibold">How can I help you today?</h2>
              <p className="mt-2 text-sm text-zinc-500">Ask me anything — science, code, history, writing and more.</p>
              <div className="mt-8 grid w-full gap-2 sm:grid-cols-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => send(s)}
                    className="rounded-xl border border-zinc-200 bg-white p-3 text-left text-sm hover:border-indigo-400 hover:bg-indigo-50 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-indigo-500 dark:hover:bg-zinc-800"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((m) =>
              showTyping && m.id === lastMsg.id ? null : <MessageBubble key={m.id} message={m} />
            )
          )}

          {showTyping && (
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-sm font-semibold text-white">N</div>
              <div className="flex gap-1 rounded-2xl border border-zinc-200 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900">
                <span className="typing-dot h-2 w-2 rounded-full bg-zinc-400" />
                <span className="typing-dot h-2 w-2 rounded-full bg-zinc-400" />
                <span className="typing-dot h-2 w-2 rounded-full bg-zinc-400" />
              </div>
            </div>
          )}

          {!loading && lastMsg?.error && (
            <button onClick={retry} className="ml-11 self-start text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400">
              ↻ Retry
            </button>
          )}
          <div ref={bottomRef} />
        </div>
      </main>

      {/* Input */}
      <footer className="border-t border-zinc-200 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-zinc-950">
        <form
          onSubmit={(e) => { e.preventDefault(); send(input); }}
          className="mx-auto flex max-w-3xl items-end gap-2 rounded-2xl border border-zinc-300 bg-zinc-50 p-2 focus-within:border-indigo-500 dark:border-zinc-700 dark:bg-zinc-900"
        >
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); }
            }}
            rows={1}
            placeholder="Message Nova…"
            className="max-h-[200px] flex-1 resize-none bg-transparent px-2 py-1.5 outline-none placeholder:text-zinc-400"
          />
          {loading ? (
            <button type="button" onClick={() => abortRef.current?.abort()}
              className="rounded-xl bg-zinc-700 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800">
              Stop
            </button>
          ) : (
            <button type="submit" disabled={!input.trim()}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-40">
              Send
            </button>
          )}
        </form>
        <p className="mx-auto mt-2 max-w-3xl text-center text-xs text-zinc-400">
          Enter to send · Shift+Enter for new line · AI can make mistakes
        </p>
      </footer>
    </div>
  );
}
