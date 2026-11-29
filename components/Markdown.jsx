"use client";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function Markdown({ content }) {
  return (
    <div className="prose prose-zinc dark:prose-invert max-w-none prose-p:my-2 prose-pre:bg-zinc-900 prose-pre:text-zinc-100 prose-pre:rounded-lg prose-code:before:content-none prose-code:after:content-none prose-code:bg-zinc-200/70 dark:prose-code:bg-zinc-800 prose-code:px-1 prose-code:py-0.5 prose-code:rounded prose-pre:prose-code:bg-transparent prose-table:text-sm">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ ...props }) => <a {...props} target="_blank" rel="noopener noreferrer" />,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
