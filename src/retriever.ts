import { CodeChunk } from "./loader";

const STOP_WORDS = new Set([
  "a", "an", "the", "is", "are", "was", "were", "be", "been",
  "where", "what", "how", "does", "do", "did",
  "in", "of", "to", "and", "or", "it", "for",
  "from", "that", "this", "with", "can", "when", "which",
]);

function stem(word: string): string {
  if (word.endsWith("ing")) return word.slice(0, -3);
  if (word.endsWith("ed") && word.length > 4) return word.slice(0, -2);
  if (word.endsWith("s") && word.length > 3) return word.slice(0, -1);
  return word;
}

function extractKeywords(question: string): string[] {
  const words = question
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .split(/\s+/)
    .filter((word) => word.length > 1 && !STOP_WORDS.has(word));

  // add stemmed variants so "fails" also matches "failed", "failing", etc.
  const withStems = words.flatMap((w) => [w, stem(w)]);
  return [...new Set(withStems)];
}

function scoreChunk(chunk: CodeChunk, keywords: string[]): number {
  const text = chunk.content.toLowerCase();
  const signature = chunk.content.split("\n")[0].toLowerCase();
  return keywords.reduce((score, kw) => {
    if (!text.includes(kw)) return score;
    // extra point if the keyword appears in the function/type name itself
    return score + (signature.includes(kw) ? 2 : 1);
  }, 0);
}

export function findRelevantChunks(
  question: string,
  chunks: CodeChunk[],
  topK = 3
): CodeChunk[] {
  const keywords = extractKeywords(question);

  if (keywords.length === 0) return chunks.slice(0, topK);

  const scored = chunks
    .map((chunk) => ({ chunk, score: scoreChunk(chunk, keywords) }))
    .sort((a, b) => b.score - a.score);

  const relevant = scored.filter((s) => s.score > 0).slice(0, topK);

  // fallback: if nothing matched, return the top chunks anyway
  const result = relevant.length > 0 ? relevant : scored.slice(0, topK);

  return result.map((s) => s.chunk);
}
