"use client";
import Markdown from "./Markdown";


export default function MessageBubble({ message }) {
  const isUser = message.role === "user";

  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] sm:max-w-[75%] rounded-2xl rounded-br-sm bg-indigo-600 px-4 py-2.5 text-white whitespace-pre-wrap break-words shadow-sm">
          {message.content}
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-3">
      <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-sm font-semibold text-white">
        N
      </div>
      <div
        className={`min-w-0 max-w-[85%] sm:max-w-[80%] rounded-2xl rounded-tl-sm px-4 py-2.5 shadow-sm ${
          message.error
            ? "border border-red-300 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-950/50 dark:text-red-200"
            : "bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800"
        }`}
      >
        {message.error ? <p className="text-sm">⚠️ {message.content}</p> : <Markdown content={message.content} />}
      </div>
    </div>
  );
}
