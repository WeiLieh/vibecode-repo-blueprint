// Rules that link the tests to the app spec. Each rule returns a list of problems; an empty list means healthy.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";

const TEST_TITLE = /\b(?:it|test)(?:\.\w+)*\s*\(\s*(["'`])(.*?)\1/g;
const SWITCHED_OFF = /\b(?:it|test|describe)\.(?:skip|todo|only|fails)\b|\bx(?:it|describe|test)\s*\(/;
// The requirement numbers at the start of a title, such as "6.3.1 and 6.3.5: one tap logs a glass".
const NAMED = /^((?:6(?:\.\d+)+(?:,? and |, |\b))+)/;

// Every numbered paragraph in section 6 of APP-SPEC.md, or in a screen's own file.
export function requirementNumbers(text: string, wholeFile = false): string[] {
  const part = wholeFile ? text : (text.split(/^## 6\. /m)[1]?.split(/^## /m)[0] ?? "");
  return [...part.matchAll(/^\*\*(\d+(?:\.\d+)+)\*\* (?!\()/gm)].map((m) => m[1]);
}

export function numbersInTests(text: string): string[] {
  return [...text.matchAll(TEST_TITLE)].flatMap((m) => m[2].match(NAMED)?.[1].match(/\d+(?:\.\d+)+/g) ?? []);
}

export function switchedOffTests(text: string): string[] {
  return text.split(/\r?\n/).flatMap((line, i) => (SWITCHED_OFF.test(line) ? [`test switched off on line ${i + 1}`] : []));
}

export function checkSpecLinks(root: string): { problems: string[]; untested: string[] } {
  const spec = join(root, "docs/APP-SPEC.md");
  const screens = join(root, "docs/screens");
  const requirements = new Set([
    ...(existsSync(spec) ? requirementNumbers(readFileSync(spec, "utf8")) : []),
    ...(existsSync(screens) ? readdirSync(screens).filter((f) => f.endsWith(".md")) : []).flatMap((f) =>
      requirementNumbers(readFileSync(join(screens, f), "utf8"), true),
    ),
  ]);
  const tested = new Set<string>();
  const problems: string[] = [];
  const walk = (dir: string) => {
    if (!existsSync(dir)) return;
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (/\.(test|spec)\.[jt]sx?$/.test(entry.name) && !entry.name.startsWith("spec-links.")) {
        const text = readFileSync(path, "utf8");
        const name = relative(root, path).replace(/\\/g, "/");
        problems.push(...switchedOffTests(text).map((p) => `${name}: ${p}`));
        for (const n of numbersInTests(text)) {
          tested.add(n);
          if (!requirements.has(n)) problems.push(`${name}: a test names requirement ${n}, which is not in the app spec`);
        }
      }
    }
  };
  walk(join(root, "tests"));
  walk(join(root, "src"));
  return { problems, untested: [...requirements].filter((n) => !tested.has(n)) };
}
