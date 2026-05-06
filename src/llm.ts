import { CodeChunk } from "./loader";

const OLLAMA_URL = "http://localhost:11434/api/generate";
const MODEL = "qwen2.5-coder:7b";

function buildPrompt(question: string, chunks: CodeChunk[]): string {
  const context = chunks
    .map((c) => `--- ${c.file} (lines ${c.startLine}-${c.endLine}) ---\n${c.content}`)
    .join("\n\n");

  return `You are a code assistant. Answer the question using only the code provided below.
Be concise and direct. If the answer cannot be found in the code, say exactly: "Not enough information found."

Code:
${context}

Question: ${question}
Answer:`;
}

export async function askLLM(question: string, chunks: CodeChunk[]): Promise<string> {
  const prompt = buildPrompt(question, chunks);

  const response = await fetch(OLLAMA_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: MODEL, prompt, stream: false, options: { temperature: 0 } }),
  });

  if (!response.ok) {
    throw new Error(`Ollama request failed: ${response.status} ${response.statusText}`);
  }

  const data = await response.json() as { response: string };
  return data.response.trim();
}
