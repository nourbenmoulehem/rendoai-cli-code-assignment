import fs from "fs"; // node builtin filesystem
import path from "path";

export interface CodeChunk { // one chunk is a logical bloc of code (func, interface ... )
  file: string;
  startLine: number;
  endLine: number;
  content: string;
}


function chunkFileContent(filename: string, source: string): CodeChunk[] {
  const lines = source.split("\n");
  const chunks: CodeChunk[] = [];

  let chunkStart = -1;
  let depth = 0;
  let hasBrace = false; // did the chunk open a { yet

  const isBlockStart = (line: string) =>
    /^export\s+(async\s+)?(function|const|interface|type|class)\s+/.test(line) ||
    /^(async\s+)?function\s+\w+/.test(line);

  const saveChunk = (endLine: number) => {
    chunks.push({
      file: filename,
      startLine: chunkStart + 1,
      endLine: endLine + 1,
      content: lines.slice(chunkStart, endLine + 1).join("\n"),
    });
    chunkStart = -1;
    depth = 0;
    hasBrace = false;
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const opens = (line.match(/{/g) || []).length;
    const closes = (line.match(/}/g) || []).length;

    if (chunkStart === -1) {
      if (isBlockStart(line)) {
        chunkStart = i;
        depth = opens - closes;
        hasBrace = opens > 0;
        // single-line with no braces (e.g. export type X = "a" | "b";)
        if (!hasBrace && line.trim().endsWith(";")) saveChunk(i);
      }
      continue;
    }

    if (hasBrace) {
      // track depth until the opening brace is matched
      depth += opens - closes;
      if (depth <= 0) saveChunk(i);
    } else {
      // function signature spans multiple lines before the opening {
      if (opens > 0) {
        hasBrace = true;
        depth += opens - closes;
        if (depth <= 0) saveChunk(i);
      } else if (line.trim().endsWith(";")) {
        // multi-line type union ending with semicolon
        saveChunk(i);
      }
    }
  }

  if (chunkStart !== -1) saveChunk(lines.length - 1);

  return chunks;
}

export function loadCodebase(dir: string): CodeChunk[] {
  const files = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".ts"))
    .sort();

  const allChunks: CodeChunk[] = [];

  for (const file of files) {
    const fullPath = path.join(dir, file);
    const source = fs.readFileSync(fullPath, "utf-8");
    const chunks = chunkFileContent(file, source);
    allChunks.push(...chunks);
  }

  return allChunks;
}
