// Docs health check rules. Each rule returns a list of problems; an empty list means healthy.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

const VERSION_LINE = /Version \d+\.\d+, (\d{1,2} [A-Z][a-z]+ \d{4}|\{\{DATE\}\})/;
const NUMBER = /^\*\*(\d+(?:\.\d+)*)\*\*/;
const BULLET = /^\s*[-*+] /;
const LINK = /\[[^\]]*\]\(([^)\s]+)\)/g;
const CLAUDE_HEADINGS = ["Role", "Goal", "Output", "Guardrails", "Extra Context"];

// Lines outside ``` code blocks, with their line numbers (counting from 1).
function proseLines(text: string): { line: string; at: number }[] {
  const out: { line: string; at: number }[] = [];
  let inCode = false;
  text.split(/\r?\n/).forEach((line, i) => {
    if (line.trimStart().startsWith("```")) inCode = !inCode;
    else if (!inCode) out.push({ line, at: i + 1 });
  });
  return out;
}

export function checkVersionLine(text: string): string[] {
  const top = text.split(/\r?\n/).slice(0, 15).join("\n");
  return VERSION_LINE.test(top) ? [] : ["no version line"];
}

export function checkUniqueNumbers(text: string): string[] {
  const seen = new Set<string>();
  const repeated: string[] = [];
  for (const { line } of proseLines(text)) {
    const n = line.match(NUMBER)?.[1];
    if (!n) continue;
    if (seen.has(n) && !repeated.includes(n)) repeated.push(n);
    seen.add(n);
  }
  return repeated.map((n) => `number ${n} used more than once`);
}

export function checkNoBullets(text: string): string[] {
  return proseLines(text)
    .filter(({ line }) => BULLET.test(line))
    .map(({ at }) => `bullet point on line ${at}`);
}

export function checkLinks(text: string, filePath: string, exists: (path: string) => boolean): string[] {
  const problems: string[] = [];
  for (const { line } of proseLines(text)) {
    for (const match of line.matchAll(LINK)) {
      const target = match[1].split("#")[0];
      if (!target || /^[a-z]+:/i.test(target)) continue;
      if (!exists(resolve(dirname(filePath), target))) problems.push(`broken link to ${target}`);
    }
  }
  return problems;
}

export function checkSize(text: string, maxLines: number): string[] {
  const lines = text.replace(/\r?\n$/, "").split(/\r?\n/).length;
  return lines > maxLines ? [`${lines} lines, over the limit of ${maxLines}`] : [];
}

export function checkClaudeHeadings(text: string): string[] {
  const found = proseLines(text)
    .map(({ line }) => line.match(/^## \d+\. (.+)$/)?.[1]?.trim())
    .filter((h): h is string => Boolean(h));
  const inOrder = CLAUDE_HEADINGS.every((h, i) => found[i] === h) && found.length === CLAUDE_HEADINGS.length;
  return inOrder ? [] : ["headings missing or out of order"];
}

export function missingFiles(required: string[], exists: (path: string) => boolean): string[] {
  return required.filter((path) => !exists(path));
}

// Files every project must have.
export const REQUIRED_FILES = [
  "CLAUDE.md",
  "docs/APP-SPEC.md",
  "docs/CONTEXT.md",
  "docs/PROGRESS.md",
  "docs/KNOWN-ISSUES.md",
  "docs/ERROR-LOG.md",
  ".claude/settings.json",
  ".claude/hooks/lock.mjs",
  ".claude/agents/privacy-security-reviewer.md",
  ".claude/agents/spec-compliance-checker.md",
];

// The documents the rules apply to: CLAUDE.md, everything in docs/ and the reviewer helpers.
function documents(root: string): string[] {
  const found: string[] = [];
  const walk = (dir: string) => {
    if (!existsSync(dir)) return;
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (entry.name.endsWith(".md")) found.push(path);
    }
  };
  if (existsSync(join(root, "CLAUDE.md"))) found.push(join(root, "CLAUDE.md"));
  walk(join(root, "docs"));
  walk(join(root, ".claude", "agents"));
  return found;
}

export function checkDocsHealth(root: string): string[] {
  const problems = missingFiles(REQUIRED_FILES, (p) => existsSync(join(root, p))).map((p) => `missing file ${p}`);
  for (const file of documents(root)) {
    const text = readFileSync(file, "utf8");
    const name = relative(root, file).replace(/\\/g, "/");
    const isClaude = name === "CLAUDE.md";
    const found = [
      ...checkVersionLine(text),
      ...checkUniqueNumbers(text),
      ...checkNoBullets(text),
      ...checkLinks(text, file, existsSync),
      ...checkSize(text, isClaude ? 100 : 300),
      ...(isClaude ? checkClaudeHeadings(text) : []),
    ];
    problems.push(...found.map((p) => `${name}: ${p}`));
  }
  return problems;
}
