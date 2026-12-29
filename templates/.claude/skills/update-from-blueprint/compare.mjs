// Lists every file that differs between this project and the latest blueprint, so none is left out.
// Usage: node compare.mjs <folder holding the downloaded blueprint> [project folder]
// It only reads files. Dates, version numbers and the project's own names are ignored.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import console from "node:console";
import process from "node:process";

const [blueprint, project = process.cwd()] = process.argv.slice(2);
if (!blueprint || !existsSync(join(blueprint, "templates"))) {
  console.error("Give the folder that holds the downloaded blueprint.");
  process.exit(1);
}
const read = (path) => readFileSync(path, "utf8").replace(/\r\n/g, "\n");
const pkg = JSON.parse(read(join(project, "package.json")));
const claude = read(join(project, "CLAUDE.md"));
const isWeb = Boolean({ ...pkg.dependencies, ...pkg.devDependencies }.vite);

const blanks = {
  APP_NAME: claude.match(/^# CLAUDE\.md: (.+)$/m)?.[1] ?? "",
  APP_SLUG: pkg.name,
  STACK: isWeb ? "React web app built with Vite" : "Node.js server",
  BUILD_COMMAND: isWeb ? "vite build" : "tsc",
  START_COMMAND: isWeb ? "vite" : "npm run build && node dist/src/index.js",
};
const tidy = (text) =>
  text
    .replace(/\{\{(\w+)\}\}/g, (blank, name) => blanks[name] ?? blank)
    .replace(/\{\{DATE\}\}|\b\d{1,2} [A-Z][a-z]+ \d{4}\b/g, "DATE")
    .replace(/blueprint v(\{\{BLUEPRINT_VERSION\}\}|\d+\.\d+)/g, "blueprint vX")
    .replace(/\bVersion \d+\.\d+/g, "Version X")
    .trimEnd();

const files = new Map();
const add = (base, skip) => {
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      const name = relative(base, path).replace(/\\/g, "/");
      if (name === skip) continue;
      if (entry.isDirectory()) walk(path);
      else files.set(name, path);
    }
  };
  walk(base);
};
add(join(blueprint, "templates"), "_stacks");
add(join(blueprint, "templates/_stacks", isWeb ? "web" : "server"));

const kind = (name) => {
  if (/^docs\//.test(name)) return "the owner's document: offer only new instructions, never change their words";
  if (/^(src\/|index\.html|tests\/app\.test)/.test(name)) return "starter code the owner's app has replaced: normally leave it alone";
  if (name === "package.json") return "keep the owner's packages and scripts: offer only the lines that are new";
  return "blueprint file";
};
const found = [];
for (const [name, path] of [...files].sort()) {
  const here = join(project, name);
  if (!existsSync(here)) found.push(["NEW", name]);
  else if (tidy(read(path)) !== tidy(read(here))) found.push(["CHANGED", name]);
}
console.log(`Checked ${files.size} files: ${found.length} to explain, ${files.size - found.length} the same.\n`);
found.forEach(([state, name], i) => console.log(`${i + 1}. ${state} ${name} (${kind(name)})\n   ${files.get(name)}`));
