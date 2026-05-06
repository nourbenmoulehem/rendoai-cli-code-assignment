# Code Q&A CLI

A command-line tool that lets you ask questions about a TypeScript codebase and get answers with source references — powered by a local LLM.

## What it does

You run it, type a question, and it tells you where in the code the answer is. Everything runs locally.

```
Ask a question: What happens when a notification fails?

Answer: When a notification fails, the failed field is set to true on the
notification object. It is still saved to the list, but without a sentAt
timestamp. You can retrieve all failed ones using getFailedNotifications().

Sources:
  → notifications.ts (lines 38–55)
  → notifications.ts (lines 68–73)
```

## Setup

**Requirements:**
- Node.js 18+
- [Ollama](https://ollama.com) installed and running

**Install Ollama and pull the model:**
```bash
ollama serve &
ollama pull qwen2.5-coder:7b
```

**Install dependencies:**
```bash
npm install
```

**Build:**
```bash
npm run build
```

## How to run

```bash
npm start
```

Type your question and press Enter. Type `exit` to quit. You can keep asking follow-up questions in the same session.

## Approach

The codebase files are loaded once at startup and split into chunks (one per function, interface, or type). When you ask a question, the tool scores each chunk by how many relevant keywords from your question appear in it, picks the top 3, and sends only those to the LLM as context.

The LLM then reads the code and answers in plain English. The sources shown at the end are the exact chunks that were used — so you can always verify the answer yourself.

No vector databases, no embeddings. Just keyword matching + a local LLM. Keeps it simple and transparent.

## Model

**qwen2.5-coder:7b** via Ollama. Chosen because it's specifically trained on code — it understands function signatures, types, and code structure better than a general-purpose model. Runs fully on GPU (tested on RTX 3060 12GB). Ollama was the obvious choice for local inference — easy to set up and exposes a simple HTTP API.

## Limitations

- Keyword matching isn't semantic — if you ask about "booking" but the code says "reservation", it might miss it
- The chunker is heuristic-based, so very unusual TypeScript patterns might not split cleanly
- Answers are only as good as the top-3 chunks retrieved — if the relevant code scores low, the answer suffers
- No persistence between sessions

## Possible improvements

- Use embeddings for smarter retrieval
- Let the user point it at any codebase folder, not just the built-in one
- Stream the LLM response token by token instead of waiting for the full answer
