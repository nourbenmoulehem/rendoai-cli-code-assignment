# Code Q&A CLI

Ask a question about a TypeScript codebase, get a straight answer, and see exactly which file and lines it came from.

```
Ask a question: What happens when a notification fails?

Answer: When a notification fails, notification.failed is set to true inside
the catch block of sendNotification. The notification still gets pushed to
the list and returned — but without a sentAt timestamp.

Sources:
  → notifications.ts (lines 29–63)
  → notifications.ts (lines 96–98)
  → notifications.ts (lines 10–18)
```

The codebase used here is a small TypeScript backend covering reservations, support tickets, pricing, and notifications.

## Setup

You need Node.js 18+ and [Ollama](https://ollama.com) installed.

```bash
# start Ollama and pull the model
ollama serve &
ollama pull qwen2.5-coder:7b

# install and build
npm install
npm run build
```

## Running

```bash
npm start
```

Type your question, press Enter. Keep asking follow-up questions in the same session. Type `exit` to quit.

## How it works

At startup, each `.ts` file is split into chunks — one per function, interface, or type — with line numbers tracked. When you ask something, each chunk gets a score based on how many of your question's keywords appear in it (with basic stemming, so "fails" also matches "failed"). The top 3 chunks go into the prompt alongside your question, and the LLM answers using only that code.

The sources at the bottom are the exact chunks the LLM saw — you can open the file and verify.

## Why these choices

**qwen2.5-coder:7b** — fine-tuned on code, gives noticeably better answers on TypeScript than a general-purpose model the same size. Runs on GPU (RTX 3060 12GB).

**Keyword scoring over embeddings** — transparent and easy to reason about. You can tell exactly why a chunk was picked. Good enough for a focused codebase.

**No streaming** — simpler implementation, cleaner output for a CLI.

