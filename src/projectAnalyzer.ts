import * as fs from "fs";
import { Ollama } from "ollama";
import { angularProjectAnalysisPrompt } from "./prompts";

const MAX_SNAPSHOT_FILES = 20;   // cap how many files go into the context snapshot
const MAX_FILE_CHARS = 1500;     // truncate large files in the snapshot

export async function buildProjectContext(
  files: string[],
  ollamaModel: string,
  ollamaHost: string
): Promise<string> {
  console.log("\n📦 Analyzing overall project structure...");

  const snapshotFiles = files.slice(0, MAX_SNAPSHOT_FILES);

  const snapshot = snapshotFiles
    .map((filePath) => {
      try {
        const code = fs.readFileSync(filePath, "utf-8");
        const truncated =
          code.length > MAX_FILE_CHARS
            ? code.slice(0, MAX_FILE_CHARS) + "\n// ... (truncated)"
            : code;
        return `### ${filePath}\n${truncated}`;
      } catch {
        return `### ${filePath}\n// Could not read file`;
      }
    })
    .join("\n\n");

  const ollamaClient = new Ollama({ host: ollamaHost });

  const response = await ollamaClient.chat({
    model: ollamaModel,
    messages: [
      {
        role: "user",
        content: angularProjectAnalysisPrompt(snapshot),
      },
    ],
  });

  const context = response.message.content.trim();
  console.log("\n📋 Project context summary generated.");
  return context;
}