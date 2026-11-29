import { buildChain, toLangChainHistory } from "@/lib/llm";

export const runtime = "nodejs";

const MAX_HISTORY = 20; // keep the last N messages as context

function friendlyError(err) {
  const status = err?.status ?? 500;
  const msg = err?.message ?? "Unknown error";
  if (msg.includes("GROQ_API_KEY")) return { message: msg, status: 500 };
  if (status === 401) return { message: "Invalid API key. Check GROQ_API_KEY in .env.local.", status };
  if (status === 429) return { message: "Rate limit hit. Please wait a moment and try again.", status };
  if (status >= 500) return { message: "The AI provider is having trouble right now. Try again shortly.", status: 502 };
  return { message: `Request failed: ${msg}`, status };
}

export async function POST(req) {
  let messages;
  try {
    const body = await req.json();
    messages = body?.messages;
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (!Array.isArray(messages) || messages.length === 0) {
    return Response.json({ error: "No messages provided." }, { status: 400 });
  }

  const clean = messages.filter((m) => !m.error && m.content?.trim());
  const last = clean[clean.length - 1];
  if (!last || last.role !== "user") {
    return Response.json({ error: "Last message must be from the user." }, { status: 400 });
  }

  const history = toLangChainHistory(clean.slice(0, -1).slice(-MAX_HISTORY));

  let iterator, first;
  try {
    const chain = buildChain();
    const stream = await chain.stream({ history, input: last.content });
    iterator = stream[Symbol.asyncIterator]();
    // Pull the first chunk now so auth/rate-limit errors return a proper HTTP status
    first = await iterator.next();
  } catch (err) {
    const { message, status } = friendlyError(err);
    return Response.json({ error: message }, { status });
  }

  // Stream tokens back to the browser as plain text
  const encoder = new TextEncoder();
  const body = new ReadableStream({
    async start(controller) {
      try {
        let result = first;
        while (!result.done) {
          controller.enqueue(encoder.encode(result.value));
          result = await iterator.next();
        }
      } catch (err) {
        const { message } = friendlyError(err);
        controller.enqueue(encoder.encode(`\n\n[[ERROR]]${message}`));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-cache" },
  });
}
