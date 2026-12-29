// Spec link check: catches tests that have been switched off, and tests that name a requirement the app spec does not have.
// It cannot judge whether the code does what a requirement says. That is the spec-compliance-checker helper's job.
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { checkSpecLinks, numbersInTests, requirementNumbers, switchedOffTests } from "./spec-links.js";

describe("spec links", () => {
  it("reads the requirement numbers in section 6 only, and leaves out the instructions in brackets", () => {
    const spec = "## 5. Screen flow\n\n**5.1** S1.\n\n## 6. Requirements\n\n**6.1** (Instructions.)\n\n**6.3.1** S1: a.\n\n## 7. Done\n\n**7.1** x\n";
    expect(requirementNumbers(spec)).toEqual(["6.3.1"]);
  });
  it("reads the numbers at the start of a test's name", () => {
    expect(numbersInTests('it("6.3.1 and 6.3.5: one tap", () => {});\nit("6.4 undo", () => {});\nit("version 1.2 works", () => {});')).toEqual(["6.3.1", "6.3.5", "6.4"]);
  });
  it("notices a test that is switched off", () => {
    expect(switchedOffTests('it("a", f);\nit.skip("b", f);')).toEqual(["test switched off on line 2"]);
  });
  it("this project's tests match its app spec", () => {
    const { problems, untested } = checkSpecLinks(join(dirname(fileURLToPath(import.meta.url)), ".."));
    if (untested.length) console.info(`Requirements with no test yet: ${untested.length} (${untested.slice(0, 10).join(", ")}${untested.length > 10 ? ", ..." : ""})`);
    expect(problems).toEqual([]);
  });
});
