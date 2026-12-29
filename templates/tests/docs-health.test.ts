// Docs health check: keeps the project's documents in the agreed shape.
// Part 1 checks each rule on small made-up documents. Part 2 runs the rules on this project's real documents.
import { describe, expect, it } from "vitest";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  checkClaudeHeadings,
  checkDocsHealth,
  checkLinks,
  checkNoBullets,
  checkSize,
  checkUniqueNumbers,
  checkVersionLine,
  missingFiles,
} from "./docs-health.js";

const good = "# Title\n\n**0.1** Version 1.0, 14 December 2026.\n\n**1.1** First.\n\n**1.2** Second.\n";

describe("version line", () => {
  it("passes a document with a version line near the top", () => {
    expect(checkVersionLine(good)).toEqual([]);
  });
  it("passes a template whose date is still a blank", () => {
    // Written in two parts so that the setup, which fills in every blank, leaves this one alone.
    expect(checkVersionLine("# T\n\n**0.1** Version 0.1, {" + "{DATE}}.\n")).toEqual([]);
  });
  it("fails a document with no version line", () => {
    expect(checkVersionLine("# Title\n\n**1.1** Text.\n")).toEqual(["no version line"]);
  });
});

describe("paragraph numbers", () => {
  it("passes when every number is used once", () => {
    expect(checkUniqueNumbers(good)).toEqual([]);
  });
  it("fails when a number is used twice", () => {
    expect(checkUniqueNumbers(good + "\n**1.2** Again.\n")).toEqual(["number 1.2 used more than once"]);
  });
  it("ignores numbers inside code blocks", () => {
    expect(checkUniqueNumbers(good + "\n```\n**1.2** example\n```\n")).toEqual([]);
  });
});

describe("bullet points", () => {
  it("passes a document without bullets", () => {
    expect(checkNoBullets(good)).toEqual([]);
  });
  it("fails a document with a bullet point", () => {
    expect(checkNoBullets(good + "\n- a bullet\n")).toEqual(["bullet point on line 9"]);
  });
  it("ignores bullets inside code blocks", () => {
    expect(checkNoBullets(good + "\n```\n- not a bullet\n```\n")).toEqual([]);
  });
});

describe("links", () => {
  const exists = (path: string) => path.endsWith("real.md");
  it("passes when every local link points to a file that exists", () => {
    expect(checkLinks("See [this](real.md) and [web](https://example.com).", "/p/doc.md", exists)).toEqual([]);
  });
  it("fails when a local link points to a missing file", () => {
    expect(checkLinks("See [this](missing.md#part).", "/p/doc.md", exists)).toEqual(["broken link to missing.md"]);
  });
});

describe("size", () => {
  it("passes a document within its limit", () => {
    expect(checkSize("a\nb\nc\n", 3)).toEqual([]);
  });
  it("fails a document over its limit", () => {
    expect(checkSize("a\nb\nc\nd\n", 3)).toEqual(["4 lines, over the limit of 3"]);
  });
});

describe("CLAUDE.md headings", () => {
  const headings = ["Role", "Goal", "Output", "Guardrails", "Extra Context"].map((h, i) => `## ${i + 1}. ${h}`);
  it("passes when the five headings are present and in order", () => {
    expect(checkClaudeHeadings(headings.join("\n\n"))).toEqual([]);
  });
  it("fails when a heading is missing", () => {
    expect(checkClaudeHeadings(headings.slice(0, 4).join("\n\n"))).toEqual(["headings missing or out of order"]);
  });
  it("fails when headings are out of order", () => {
    expect(checkClaudeHeadings([headings[1], headings[0], ...headings.slice(2)].join("\n\n"))).toEqual([
      "headings missing or out of order",
    ]);
  });
});

describe("required files", () => {
  it("passes when every required file exists", () => {
    expect(missingFiles(["a.md", "b.md"], () => true)).toEqual([]);
  });
  it("names each missing file", () => {
    expect(missingFiles(["a.md", "b.md"], (p) => p.endsWith("a.md"))).toEqual(["b.md"]);
  });
});

describe("this project's documents", () => {
  it("are all healthy", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "..");
    expect(checkDocsHealth(root)).toEqual([]);
  });
});
