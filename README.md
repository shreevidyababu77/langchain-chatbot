# Nova — AI Chatbot with LangChain.js

A general-purpose AI chatbot built with **Next.js (App Router)**, **React**, **Tailwind CSS** and **LangChain.js**, powered by **Groq** (Llama 3.3 70B).

## Features

- 💬 Answers questions on any topic
- 🔗 Model integrated through **LangChain.js** (`ChatGroq` + `ChatPromptTemplate` + LCEL pipeline)
- 🧠 **Conversation history** — previous messages are sent as context via `MessagesPlaceholder`
- 🎭 **System prompt** defines the bot's personality and behaviour (`lib/llm.js`)
- ✍️ **Markdown rendering** (headings, lists, tables, code blocks) with `react-markdown` + `remark-gfm`
- ⚡ Streaming responses (token by token) with a Stop button
- ⏳ Loading indicator and ⚠️ friendly error messages (missing/invalid key, rate limits, network errors) with Retry
- 📱 Clean, responsive UI with dark mode support
- 🔐 API key stored server-side in environment variables — never exposed to the browser

## Tech Stack

| Layer | Tech |
|---|---|
| Framework | Next.js 16, React 19, JavaScript |
| Styling | Tailwind CSS v4 + Typography plugin |
| LLM orchestration | LangChain.js (`@langchain/core`, `@langchain/groq`) |
| AI provider | Groq — `llama-3.3-70b-versatile` |

## Project Structure

```
app/
  api/chat/route.js   # POST endpoint: runs the LangChain chain and streams the reply
  layout.js, page.js, globals.css
components/
  Chat.jsx            # Chat UI, state, history, streaming, errors
  MessageBubble.jsx   # User / assistant message bubbles
  Markdown.jsx        # Markdown renderer
lib/
  llm.js              # System prompt, prompt template, model + chain
```

## Getting Started

1. **Clone & install**
   ```bash
   git clone <your-repo-url>
   cd langchain-chatbot
   npm install
   ```
2. **Add your API key** — get a free key at [console.groq.com/keys](https://console.groq.com/keys), then:
   ```bash
   cp .env.example .env.local
   # edit .env.local and set GROQ_API_KEY=...
   ```
3. **Run**
   ```bash
   npm run dev
   ```
   Open http://localhost:3000

## How it works

1. The browser keeps the chat history in React state and sends it to `/api/chat` with each new message.
2. The API route converts it into LangChain `HumanMessage` / `AIMessage` objects (last 20 kept).
3. The chain `prompt → ChatGroq → StringOutputParser` runs with the system prompt + history + new input.
4. Tokens are streamed back and rendered as Markdown in real time.

## Screenshots

![Home](screenshots/home.png)
![Chat](screenshots/chat.png)
