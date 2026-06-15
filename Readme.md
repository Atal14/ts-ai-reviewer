# ts-ai-reviewer

A local AI agent that scans TypeScript and Angular projects, reviews each file, and outputs annotated copies with inline improvement suggestions — all powered by [Ollama](https://ollama.com) running on your machine. No data leaves your computer.

---

## Features

- 🔍 Scans a directory recursively for `.ts` files
- 🤖 Uses a local LLM via Ollama to review each file
- 💬 Adds `// SUGGESTION:` comments inline — original files are never modified
- 🅰️ **Angular mode**: first analyzes the whole project for context, then reviews each file with Angular-specific best practices
- 📄 Saves a `project-context.md` summary in Angular mode
- ⚙️ Fully configurable via `.env`

---

## Prerequisites

| Tool | Version | Link |
|------|---------|------|
| Node.js | v18+ | [nodejs.org](https://nodejs.org) |
| Ollama | Latest | [ollama.com](https://ollama.com) |
| qwen2.5:7b model | — | See below |

Pull the model if you haven't already:

```bash
ollama pull qwen2.5:7b
```

---

## Setup

```bash
# 1. Clone the repo
git clone https://github.com/Atal14/ts-ai-reviewer.git
cd ts-ai-reviewer

# 2. Install dependencies
npm install

# 3. Copy the example env file and configure it
cp .env.example .env
```

Open `.env` and set your options:

```env
OLLAMA_HOST=http://localhost:11434
OLLAMA_MODEL=qwen2.5:7b
TARGET_DIR=./src
PROJECT_TYPE=typescript   # or: angular
```

---

## Usage

### TypeScript project

```bash
npm run review
# or point to a specific directory:
npm run review ./path/to/your/project/src
```

### Angular project

Set `PROJECT_TYPE=angular` in your `.env`, then:

```bash
npm run review:angular
# or:
npm run review ./path/to/angular/src
```

> In Angular mode the agent first reads all files to build a project-wide context summary, then reviews each file with that context in mind.

---

## Output

All reviewed files are written to a `reviews/` folder in the project root — mirroring the original directory structure.

```
reviews/
  project-context.md          ← Angular mode only: project summary
  src/
    app/
      app.component.reviewed.ts
      user.service.reviewed.ts
      ...
```

Each `.reviewed.ts` file contains the original code with `// SUGGESTION:` comments added by the model.

---

## Configuration Reference

| Variable | Default | Description |
|----------|---------|-------------|
| `OLLAMA_HOST` | `http://localhost:11434` | Ollama server URL |
| `OLLAMA_MODEL` | `qwen2.5:7b` | Model name to use |
| `TARGET_DIR` | `./src` | Directory to scan |
| `PROJECT_TYPE` | `typescript` | `typescript` or `angular` |

---

## Using a Different Model

You can swap the model to anything Ollama supports. Larger models give better suggestions:

```bash
ollama pull qwen2.5:14b
# then update OLLAMA_MODEL=qwen2.5:14b in .env
```

Other good options: `codellama`, `deepseek-coder-v2`, `llama3.1`.

---