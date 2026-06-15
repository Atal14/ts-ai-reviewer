import * as fs from "fs";
import * as path from "path";
import { Ollama } from "ollama";
import { angularFileReviewPrompt, typescriptReviewPrompt } from "./prompts";

function stripCodeFences(text: string): string {
  return text
    .replace(/^```typescript\n?/, "")
    .replace(/^```ts\n?/, "")
    .replace(/^```\n?/, "")
    .replace(/```$/, "")
    .trim();
}

function getOutputPath(filePath: string, outputDir: string): string {
  const fileName = path.basename(filePath).replace(/\.ts$/, ".reviewed.ts");
  const relativePath = path.relative(process.cwd(), path.dirname(filePath));
  const outDir = path.join(outputDir, relativePath);
  fs.mkdirSync(outDir, { recursive: true });
  return path.join(outDir, fileName);
}

export async function reviewTypeScriptFile(
  filePath: string,
  ollamaModel: string,
  ollamaHost: string,
  outputDir: string
): Promise<void> {
  console.log(`  🔍 Reviewing: ${filePath}`);

  const code = fs.readFileSync(filePath, "utf-8");
  const ollamaClient = new Ollama({ host: ollamaHost });

  const response = await ollamaClient.chat({
    model: ollamaModel,
    messages: [
      {
        role: "user",
        content: typescriptReviewPrompt(code, filePath),
      },
    ],
  });

  const reviewed = stripCodeFences(response.message.content);
  const outputPath = getOutputPath(filePath, outputDir);
  fs.writeFileSync(outputPath, reviewed, "utf-8");

  console.log(`  ✅ Saved: ${outputPath}`);
}

export async function reviewAngularFile(
  filePath: string,
  projectContext: string,
  ollamaModel: string,
  ollamaHost: string,
  outputDir: string
): Promise<void> {
  console.log(`  🔍 Reviewing: ${filePath}`);

  const code = fs.readFileSync(filePath, "utf-8");
  const ollamaClient = new Ollama({ host: ollamaHost });

  const response = await ollamaClient.chat({
    model: ollamaModel,
    messages: [
      {
        role: "user",
        content: angularFileReviewPrompt(code, filePath, projectContext),
      },
    ],
  });

  const reviewed = stripCodeFences(response.message.content);
  const outputPath = getOutputPath(filePath, outputDir);
  fs.writeFileSync(outputPath, reviewed, "utf-8");

  console.log(`  ✅ Saved: ${outputPath}`);
}