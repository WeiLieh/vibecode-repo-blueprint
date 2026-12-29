// Does the file work of /setup-project (SKILL.md section 4): copies the templates in, fills in the blanks,
// then removes the blueprint's own files. New files are written and checked before anything is deleted.
// Usage: node .claude/skills/setup-project/setup.mjs --name "Plant Buddy" --type web|server --purpose "..." [--go]
// Without --go it only prints the plan.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import process from "node:process";
import { parseArgs } from "node:util";

const stop = (message) => {
  console.error(`STOPPED, nothing was changed: ${message}`);
  process.exit(1);
};
const { values } = parseArgs({
  options: { name: { type: "string" }, type: { type: "string" }, purpose: { type: "string" }, go: { type: "boolean", default: false } },
});
const { name, type, purpose, go } = values;
if (!name?.trim() || !purpose?.trim() || !["web", "server"].includes(type)) stop('give --name, --type (web or server) and --purpose.');
if (/["\\`{}<>$\n]/.test(name)) stop('the app\'s name cannot hold " \\ ` { } < > or $.');

const root = process.cwd();
if (!existsSync(join(root, "templates")) || !existsSync(join(root, "blueprint/PLAN.md"))) stop("templates/ or blueprint/PLAN.md is missing. The setup may have run already.");
let remote = "";
try {
  remote = execFileSync("git", ["remote", "get-url", "origin"], { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
} catch {
  // No GitHub link yet, which is fine.
}
if (/\/vibecode-repo-(blueprint|template)(\.git)?\/?$/.test(remote)) stop("this is the blueprint itself. Make a new repository with GitHub's \"Use this template\" button and run the setup there.");

const version = readFileSync(join(root, "blueprint/PLAN.md"), "utf8").match(/Version (\d+\.\d+)/)[1];
const web = type === "web";
const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "my-app";
const blanks = {
  APP_NAME: name.trim(),
  APP_SLUG: slug,
  DATE: new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }),
  BLUEPRINT_VERSION: version,
  STACK: web ? "React web app built with Vite" : "Node.js server",
  BUILD_COMMAND: web ? "vite build" : "tsc",
  START_COMMAND: web ? "vite" : "npm run build && node dist/src/index.js",
};
const packages = {
  dev: ["typescript", "eslint", "@eslint/js", "typescript-eslint", "vitest", "secretlint", "@types/node", ...(web ? ["vite", "@vitejs/plugin-react", "@types/react", "@types/react-dom"] : [])],
  app: web ? ["react", "react-dom"] : [],
};

// Every new file, with its blanks filled in.
const files = new Map();
const collect = (base, skip) => {
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      const to = relative(base, path).replace(/\\/g, "/");
      if (to === skip) continue;
      if (entry.isDirectory()) walk(path);
      else files.set(to, readFileSync(path, "utf8").replace(/\{\{(\w+)\}\}/g, (blank, key) => blanks[key] ?? blank));
    }
  };
  walk(base);
};
collect(join(root, "templates"), "_stacks");
collect(join(root, "templates/_stacks", type));
files.set("docs/APP-SPEC.md", files.get("docs/APP-SPEC.md").replace(/^\*\*1\.1\*\* .*$/m, () => `**1.1** ${purpose.trim()}`));
files.set("README.md", `# ${blanks.APP_NAME}\n\n${purpose.trim()}\n\nTo see the app on this computer, run \`npm start\`.\n\nMade from project blueprint v${version}.\n`);

const leftover = [...files].filter(([, text]) => text.includes("{{")).map(([to]) => to);
if (leftover.length) stop(`these files still have a blank: ${leftover.join(", ")}`);
// The blueprint's own files, which may be replaced. Any other file that is already here belongs to the owner.
const replace = ["CLAUDE.md", "README.md", "package.json", ".gitignore"];
const clash = [...files.keys()].filter((to) => existsSync(join(root, to)) && !replace.includes(to));
if (clash.length) stop(`these files are already here and are not the blueprint's: ${clash.join(", ")}`);
const remove = ["blueprint", "templates", ".claude/skills/setup-project", "LICENSE", "package-lock.json", "node_modules"].filter((p) => existsSync(join(root, p)));

console.log(`Plan for "${blanks.APP_NAME}" (${blanks.STACK}), from blueprint v${version}\n`);
console.log(`Files to add or replace (${files.size}):\n  ${[...files.keys()].sort().join("\n  ")}\n`);
console.log(`Blueprint files to delete, after the new ones are in place:\n  ${remove.join("\n  ")}\n`);
console.log(`Packages to install afterwards, once the owner says yes again:\n  npm install --save-dev ${packages.dev.join(" ")}${web ? `\n  npm install ${packages.app.join(" ")}` : ""}\n`);
if (!go) {
  console.log("PLAN ONLY: nothing was changed. Add --go to carry it out.");
  process.exit(0);
}

for (const [to, text] of files) {
  mkdirSync(dirname(join(root, to)), { recursive: true });
  writeFileSync(join(root, to), text);
}
const wrong = [...files].filter(([to, text]) => readFileSync(join(root, to), "utf8") !== text).map(([to]) => to);
if (wrong.length) {
  console.error(`STOPPED before deleting anything: these files were not written properly: ${wrong.join(", ")}`);
  process.exit(1);
}
for (const path of remove) rmSync(join(root, path), { recursive: true, force: true });
console.log(`DONE: ${files.size} files written and checked, ${remove.length} blueprint items deleted, no blanks left.`);
