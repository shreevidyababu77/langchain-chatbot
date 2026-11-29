import { ChatGroq } from "@langchain/groq";
import { ChatPromptTemplate, MessagesPlaceholder } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { AIMessage, HumanMessage } from "@langchain/core/messages";

// System prompt that defines the chatbot's behaviour
export const SYSTEM_PROMPT = `You are Nova, a friendly and knowledgeable general-purpose AI assistant.

Guidelines:
- Answer questions on any topic: science, tech, coding, history, maths, writing, everyday life, etc.
- Be accurate and concise. Prefer short paragraphs; expand only when the user asks for detail.
- Use Markdown for structure: headings, bullet lists, tables, **bold** for key terms, and fenced code blocks with a language tag for code.
- Use the earlier messages in this conversation as context, so follow-up questions make sense.
- If you're unsure or don't know something, say so honestly instead of guessing.
- Politely decline requests that are harmful or unsafe.`;

const prompt = ChatPromptTemplate.fromMessages([
  ["system", SYSTEM_PROMPT],
  new MessagesPlaceholder("history"),
  ["human", "{input}"],
]);

export function buildChain() {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error("GROQ_API_KEY is missing. Add it to your .env.local file.");
  }
  const model = new ChatGroq({
    apiKey,
    model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
    temperature: 0.7,
    maxRetries: 2,
  });
  // LCEL pipeline: prompt -> model -> plain string
  return prompt.pipe(model).pipe(new StringOutputParser());
}

// Convert UI messages into LangChain message objects (conversation memory)
export function toLangChainHistory(messages) {
  return messages.map((m) =>
    m.role === "user" ? new HumanMessage(m.content) : new AIMessage(m.content)
  );
}
