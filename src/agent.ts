import * as path from "path";
import * as dotenv from "dotenv";
import { scanAngularFiles, scanTypeScriptFiles } from "./fileScanner";
import { buildProjectContext } from "./projectAnalyzer";
import { reviewAngularFile, reviewTypeScriptFile } from "./reviewer";

dotenv.config();
console.log(process.env.PROJECT_TYPE)
const OLLAMA_HOST = process.env.OLLAMA_HOST ?? "http://localhost:11434";
const OLLAMA_MODEL = process.env.OLLAMA_MODEL ?? "qwen2.5:7b";
const TARGET_DIR = process.argv[2] ?? process.env.TARGET_DIR ?? "";
const PROJECT_TYPE = (process.env.PROJECT_TYPE ?? "typescript").toLowerCase();
const OUTPUT_DIR = path.join(process.cwd(), "reviews");

async function main(): Promise<void> {
  console.log("======================================");
  console.log("       TypeScript AI Reviewer         ");
  console.log("======================================");
  console.log(`  Model      : ${OLLAMA_MODEL}`);
  console.log(`  Host       : ${OLLAMA_HOST}`);
  console.log(`  Target dir : ${TARGET_DIR}`);
  console.log(`  Mode       : ${PROJECT_TYPE}`);
  console.log(`  Output dir : ${OUTPUT_DIR}`);
  console.log("======================================\n");

  if (PROJECT_TYPE === "angular") {
    await runAngularReview();
  } else {
    await runTypeScriptReview();
  }
}

async function runTypeScriptReview(): Promise<void> {
  const files = await scanTypeScriptFiles(TARGET_DIR);

  if (files.length === 0) {
    console.log(`❌ No TypeScript files found in: ${TARGET_DIR}`);
    return;
  }

  console.log(`📁 Found ${files.length} TypeScript file(s).\n`);

  for (const file of files) {
    await reviewTypeScriptFile(file, OLLAMA_MODEL, OLLAMA_HOST, OUTPUT_DIR);
  }

  console.log(`\n🎉 Review complete! Results saved to: ${OUTPUT_DIR}`);
}

async function runAngularReview(): Promise<void> {
  const files = await scanAngularFiles(TARGET_DIR);

  if (files.length === 0) {
    console.log(`❌ No Angular/TypeScript files found in: ${TARGET_DIR}`);
    return;
  }

  console.log(`📁 Found ${files.length} Angular file(s).`);

  // Step 1: Analyze the whole project first
  const projectContext = await buildProjectContext(files, OLLAMA_MODEL, OLLAMA_HOST);

  // Optional: save the project context summary for reference
  const { promises: fs } = await import("fs");
  await fs.mkdir(OUTPUT_DIR, { recursive: true });
  await fs.writeFile(
    path.join(OUTPUT_DIR, "project-context.md"),
    `# Project Context Summary\n\n${projectContext}`,
    "utf-8"
  );
  console.log(`\n📄 Project context saved to: reviews/project-context.md`);

  // Step 2: Review each file with full context
  console.log("\n🚀 Starting per-file review...\n");

  for (const file of files) {
    await reviewAngularFile(file, projectContext, OLLAMA_MODEL, OLLAMA_HOST, OUTPUT_DIR);
  }

  console.log(`\n🎉 Review complete! Results saved to: ${OUTPUT_DIR}`);
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});