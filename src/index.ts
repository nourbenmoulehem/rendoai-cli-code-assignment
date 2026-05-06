import readline from "readline";
import path from "path";
import { loadCodebase } from "./loader";
import { findRelevantChunks } from "./retriever";
import { askLLM } from "./llm";

const CODEBASE_DIR = path.join(process.cwd(), "src", "codebase");

async function answer(question: string, chunks: ReturnType<typeof loadCodebase>) {
  const relevant = findRelevantChunks(question, chunks);
  const response = await askLLM(question, relevant);

  console.log("\n" + "─".repeat(50));
  console.log(`Question: ${question}\n`);
  console.log(`Answer: ${response}\n`);
  console.log("Sources:");
  for (const chunk of relevant) {
    console.log(`  → ${chunk.file} (lines ${chunk.startLine}–${chunk.endLine})`);
  }
  console.log("─".repeat(50) + "\n");
}

async function main() {
  console.log("Loading codebase...");
  const chunks = loadCodebase(CODEBASE_DIR);
  console.log(`Loaded ${chunks.length} chunks from ${CODEBASE_DIR}\n`);

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  rl.on("close", () => {
    console.log("\nBye!");
    process.exit(0);
  });

  const ask = () => {
    rl.question('Ask a question (or type "exit" to quit): ', async (input) => {
      const question = input.trim();

      if (question.toLowerCase() === "exit") {
        rl.close();
        return;
      }

      if (!question) {
        ask();
        return;
      }

      try {
        await answer(question, chunks);
      } catch (err) {
        console.error("Error:", (err as Error).message);
      }

      ask();
    });
  };

  ask();
}

main();
