import * as path from "path";
import { glob } from "glob";

export async function scanTypeScriptFiles(targetDir: string): Promise<string[]> {
  const pattern = path.join(targetDir, "**/*.ts").replace(/\\/g, "/");

  const files = await glob(pattern, {
    ignore: [
      "**/*.reviewed.ts",
      "**/node_modules/**",
      "**/dist/**",
      "**/*.spec.ts",
      "**/*.d.ts",
    ],
  });

  return files.sort();
}

export async function scanAngularFiles(targetDir: string): Promise<string[]> {
  const pattern = path.join(targetDir, "**/*.ts").replace(/\\/g, "/");

  const files = await glob(pattern, {
    ignore: [
      "**/*.reviewed.ts",
      "**/node_modules/**",
      "**/dist/**",
      "**/*.spec.ts",
      "**/*.d.ts",
      "**/environments/**",
    ],
  });

  // Prioritize components, services, modules first
  const priority = [".component.ts", ".service.ts", ".module.ts", ".guard.ts", ".interceptor.ts"];

  return files.sort((a, b) => {
    const aPriority = priority.findIndex((p) => a.endsWith(p));
    const bPriority = priority.findIndex((p) => b.endsWith(p));
    const aScore = aPriority === -1 ? priority.length : aPriority;
    const bScore = bPriority === -1 ? priority.length : bPriority;
    return aScore - bScore;
  });
}