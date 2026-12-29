// The settings lock, second half. Claude Code runs this script before each command, file read
// or search, and it refuses the ones that cannot be undone or that would show real passwords.
// The simple rules are in .claude/settings.json. This script also catches other ways of writing
// the same thing, such as `git -C . reset --hard` or `grep -r KEY .`.
// It is a safety net against mistakes, not a wall: it cannot see inside a script file that a
// command runs. tests/settings-lock.test.ts shows what it blocks. Made from project blueprint v{{BLUEPRINT_VERSION}}.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import process from "node:process";

// ---------- Files that can hold real passwords or keys ----------

const SECRET_NAMES = [
  /^\.env(\..+)?$/i,
  /^credentials(\.json)?$/i,
  /^secrets?\.(json|ya?ml|toml|txt)$/i,
  /^service-account.*\.json$/i,
  /^[^.].*\.(pem|key|p12|pfx)$/i,
  /^id_(rsa|dsa|ecdsa|ed25519)$/i,
];
const SAFE_NAMES = /^\.env\.example$/i;
// One of each kind, to test a wildcard such as `.e*` against.
const SAMPLES = [".env", ".env.local", "credentials.json", "secrets.json", "server.pem", "server.key", "id_rsa"];

function isSecretPath(path) {
  const parts = String(path).replace(/\\/g, "/").split(/[/:=@]/).filter(Boolean);
  if (parts.includes("owner-only")) return true;
  const name = parts.at(-1) ?? "";
  if (SAFE_NAMES.test(name)) return false;
  if (SECRET_NAMES.some((rule) => rule.test(name))) return true;
  if (!/[*?[{]/.test(name)) return false;
  // A plain `*` skips names that start with a dot, as the shell does.
  const pattern = name
    .replace(/[.+^$()|\\]/g, "\\$&")
    .replace(/\{([^}]*)\}/g, (_, list) => `(${list.replace(/,/g, "|")})`)
    .replace(/\*/g, ".*")
    .replace(/\?/g, ".");
  if (/^\*(\.\*)?$/.test(name)) return false;
  try {
    const rule = new RegExp(`^${pattern}$`, "i");
    return SAMPLES.some((sample) => rule.test(sample) && (!sample.startsWith(".") || /^[.{[]/.test(name)));
  } catch {
    return false;
  }
}

// ---------- Splitting a command line into separate commands ----------

// Drops the text of a heredoc, which is data, unless a shell or a language runs it.
function dropHeredocs(text) {
  return text.replace(
    /^(.*)<<-?\s*(["']?)(\w+)\2(.*)\n([\s\S]*?)\n[ \t]*\3[ \t]*(?=\n|\)|$)/gm,
    (whole, before, _quote, _word, after, body) =>
      /\b(ba|z|da)?sh\b/.test(before)
        ? `${before}${after}\n${body}`
        : RUNNERS_TEXT.test(before)
          ? `${before} -e '${body.replace(/'/g, '"')}' ${after}`
          : `${before}${after}`,
  );
}
const RUNNERS_TEXT = /\b(node|python\d?|py|ruby|perl|deno|bun)\b/;

// Returns a list of commands, each a list of words. Text in $( ) and backticks is added as its own command.
function splitCommands(input, { backslashEscapes = true } = {}) {
  const text = dropHeredocs(input.replace(/\r\n/g, "\n"));
  const commands = [];
  let words = [];
  let word = null;
  const endWord = () => {
    if (word !== null) words.push(word);
    word = null;
  };
  const endCommand = (separator) => {
    endWord();
    if (words.length) commands.push(Object.assign(words, { pipedInto: separator === "|" }));
    words = [];
  };
  // Reads up to the bracket that closes the one before `from`.
  const inside = (from) => {
    let depth = 1;
    let i = from;
    for (; i < text.length && depth; i++) {
      if (text[i] === "(") depth++;
      if (text[i] === ")") depth--;
    }
    return [text.slice(from, depth ? i : i - 1), i - 1];
  };
  const nested = [];
  let quote = null;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quote === "'") {
      if (c === "'") quote = null;
      else word += c;
    } else if (c === "\\" && backslashEscapes) {
      const next = text[++i];
      if (next !== "\n") word = (word ?? "") + (quote && !'"\\$`'.includes(next) ? "\\" : "") + (next ?? "");
    } else if ((c === "$" || c === "<" || c === ">") && text[i + 1] === "(" && !(quote && c !== "$")) {
      const [body, end] = inside(i + 2);
      nested.push(body);
      word = (word ?? "") + "$()";
      i = end;
    } else if (c === "`" && backslashEscapes) {
      const end = text.indexOf("`", i + 1);
      nested.push(text.slice(i + 1, end < 0 ? undefined : end));
      word = (word ?? "") + "$()";
      i = end < 0 ? text.length : end;
    } else if (quote) {
      if (c === quote) quote = null;
      else word += c;
    } else if (c === '"' || c === "'") {
      quote = c;
      word ??= "";
    } else if (c === "#" && word === null) {
      const end = text.indexOf("\n", i);
      i = end < 0 ? text.length : end - 1;
    } else if (c === "&" && (text[i + 1] === ">" || /[<>]$/.test(word ?? ""))) {
      word = (word ?? "") + c;
    } else if ("\n;|&(){}".includes(c) && !("{}".includes(c) && (word !== null || !/\s/.test(text[i + 1] ?? " ")))) {
      if (c === "|" && text[i + 1] === "|") {
        i++;
        endCommand("||");
      } else endCommand(c);
    } else if (c === "<" || c === ">") {
      if (word !== null && !/^(\d|&)$|[<>]$/.test(word)) endWord();
      word = (word ?? "") + c;
      if (text[i + 1] !== ">" && text[i + 1] !== "<" && text[i + 1] !== "&") endWord();
    } else if (/\s/.test(c)) endWord();
    else word = (word ?? "") + c;
  }
  endCommand();
  for (const body of nested) commands.push(...splitCommands(body, { backslashEscapes }));
  return commands;
}

// ---------- The rules for commands ----------

const KEEP = "This cannot be undone, so the settings lock blocks it. Stop and tell the owner; do not look for a workaround.";
const HIDE = "This could show real passwords or keys, so the settings lock blocks it. Stop and tell the owner; do not look for a workaround.";
const SEARCH =
  "A search through whole folders also reads .env files and would show real passwords, so the settings lock blocks it. " +
  "Use the Grep tool, or `git grep <text>`, which skips .env files. This is allowed and is not a workaround.";

const WRAPPERS = new Set(
  ["sudo", "command", "exec", "nohup", "time", "builtin", "then", "do", "else", "if", "while", "until", "!", "&", "env", "xargs", "timeout", "nice", "stdbuf", "npx", "bunx", "winpty"],
);
const SHELLS = new Set(["sh", "bash", "zsh", "dash", "pwsh", "powershell", "cmd"]);
const RUNNERS = new Set(["node", "python", "python3", "py", "ruby", "perl", "deno", "bun", "tsx", "php"]);
// These may name a secret file because they do not show what is in it.
const HARMLESS = new Set(["ls", "test", "[", "[[", "touch", "stat", "rm", "echo", "printf", "chmod", "mkdir", "cd", "dir", "del", "remove-item", "test-path"]);
const SEARCHERS = new Set(["grep", "egrep", "fgrep", "zgrep", "ugrep", "ag", "ack"]);
const READERS = /^(cat|head|tail|less|more|grep|egrep|fgrep|rg|sed|awk|strings|od|xxd|base64|nl|tac|type|get-content|gc)$/;

const programName = (word) =>
  word
    .replace(/\\/g, "/")
    .split("/")
    .at(-1)
    .replace(/\.(exe|cmd|bat)$/i, "")
    .toLowerCase();

// Does a list of words hold a short flag (`-rf` holds r and f) or a long one (`--force`)?
const has = (args, letters, ...long) =>
  args.some(
    (a) =>
      (letters && /^-[a-z0-9]+$/i.test(a) && [...letters].some((l) => a.slice(1).includes(l))) ||
      long.some((l) => a === l || a.startsWith(`${l}=`)),
  );

function checkGit(args) {
  let rest = args;
  while (rest.length && rest[0].startsWith("-")) {
    rest = rest.slice(["-C", "-c", "--git-dir", "--work-tree", "--namespace", "--exec-path"].includes(rest[0]) ? 2 : 1);
  }
  const [sub, ...raw] = rest;
  const cut = raw.indexOf("--");
  const flags = cut < 0 ? raw : raw.slice(0, cut);
  const stashFirst = `${KEEP} If the owner wants to drop their edits, offer \`git stash\`, which keeps a copy.`;
  switch (sub) {
    case "reset":
      return has(flags, "", "--hard", "--merge") && stashFirst;
    case "clean":
      return !has(flags, "n", "--dry-run") && KEEP;
    case "restore":
      return (!has(flags, "S", "--staged") || has(flags, "W", "--worktree")) && stashFirst;
    case "checkout":
      // Switching branch is fine. Naming files, or forcing, throws edits away.
      return (cut >= 0 || has(flags, "fp", "--force", "--patch") || flags.some((a) => /^(\.|\.\/.*|:\/.*|.+\/)$/.test(a) || (!a.startsWith("-") && !has(flags, "bB") && existsSync(a)))) && stashFirst;
    case "switch":
      return has(flags, "f", "--force", "--discard-changes") && stashFirst;
    case "branch":
      return (has(flags, "D") || (has(flags, "d", "--delete") && has(flags, "f", "--force"))) && `${KEEP} \`git branch -d\` is allowed: it only deletes a branch whose work is already merged.`;
    case "push":
      return (has(flags, "f", "--force", "--force-with-lease", "--force-if-includes", "--mirror", "--prune", "--delete") || has(flags, "d") || raw.some((a) => /^[+:]./.test(a))) && KEEP;
    case "stash":
      return ["drop", "clear"].includes(raw[0]) && KEEP;
    case "rm":
      return has(flags, "f", "--force") && KEEP;
    case "worktree":
      return raw[0] === "remove" && has(raw, "f", "--force") && KEEP;
    case "reflog":
      return ["expire", "delete"].includes(raw[0]) && KEEP;
    case "update-ref":
      return has(flags, "d", "--delete") && KEEP;
    case "filter-branch":
    case "filter-repo":
      return KEEP;
    case "gc":
      return has(flags, "", "--prune") && KEEP;
    case "grep":
      return (has(flags, "", "--no-index", "--untracked", "--no-exclude-standard") || raw.some(isSecretPath)) && SEARCH;
    case "diff":
      return ((has(flags, "", "--no-index") && raw.some((a) => !a.startsWith("-") && (existsSync(a) ? statSync(a).isDirectory() : false))) || raw.some(isSecretPath)) && HIDE;
    case "show":
    case "cat-file":
    case "blame":
      return raw.some(isSecretPath) && HIDE;
    default:
      return false;
  }
}

function checkCode(code) {
  if (/\b(rm|rmdir|unlink|rmtree|removedirs|rimraf|truncate)(Sync)?\s*\(|\bremove(Sync)?\s*\(|FileUtils\.rm|File\.delete|\bunlink\b/.test(code)) return KEEP;
  if (/(?<![\w\])}?])\.env\b(?!\.example|\.\w+\s*[)=;,|?])/.test(code) || /owner-only\/|credentials\.json|id_rsa/.test(code)) return HIDE;
  // Code that starts another command: check that command too.
  for (const [, , inner] of code.matchAll(/\b(?:exec|execSync|system|popen|run|call|check_output|spawn|spawnSync)\s*\(\s*(["'`])([\s\S]*?)\1/g)) {
    const found = checkCommand(inner);
    if (found) return found;
  }
  return false;
}

function checkWords(all, options, pipedFrom) {
  // Redirections: `< .env` reads a file, `> .env` writes one.
  const words = [];
  for (let i = 0; i < all.length; i++) {
    if (/^\d?<$/.test(all[i])) {
      if (isSecretPath(all[i + 1] ?? "")) return HIDE;
      i++;
    } else if (/^[\d&]?>>?$/.test(all[i])) i++;
    else words.push(all[i]);
  }
  let start = 0;
  let viaXargs = false;
  while (start < words.length) {
    const name = programName(words[start]);
    if (/^\w+=/.test(words[start])) start++;
    else if (WRAPPERS.has(name)) {
      if (name === "xargs") viaXargs = true;
      start++;
      // Skip the wrapper's own options, and the number that `timeout 5` or `xargs -n 1` takes.
      while (start < words.length && (/^-/.test(words[start]) || /^\d+[smh]?$/.test(words[start]) || words[start] === "{}")) start++;
    } else break;
  }
  if (start >= words.length) return false;
  const program = programName(words[start]);
  const args = words.slice(start + 1);
  const targets = args.filter((a) => !a.startsWith("-"));

  // The harmless command that proves this script is switched on (see CLAUDE.md 4.1.9).
  if (program === "echo" && args[0] === "settings-lock-test") {
    return "SETTINGS LOCK IS ON. This harmless test command was blocked on purpose, so the lock works in this session.";
  }
  if (program === "git") return checkGit(args);
  if (program === "eval") return checkCommand(args.join(" "), options);
  if (SHELLS.has(program)) {
    const at = args.findIndex((a) => /^-[a-z]*c$|^-command$|^\/\/?c$/i.test(a));
    const inner = at >= 0 && checkCommand(args.slice(at + 1).join(" "), { ...options, backslashEscapes: /sh$/.test(program) && program !== "pwsh" });
    if (inner) return inner;
  }
  if (RUNNERS.has(program)) {
    const at = args.findIndex((a) => /^(-[a-z]*[ecpr]|--eval|--print|eval)$/i.test(a));
    const found = at >= 0 && checkCode(args.slice(at + 1).join(" "));
    if (found) return found;
  }
  if (program === "rm") {
    if (has(args, "rR", "--recursive") || viaXargs || targets.some((a) => /^(\*|\.\/\*|\.|\.\.|~|\/)$/.test(a))) return KEEP;
  }
  if (["shred", "truncate", "rimraf", "del-cli", "format", "mkfs"].includes(program)) return KEEP;
  if (["rmdir", "rd", "del", "erase", "remove-item", "ri"].includes(program)) {
    if (args.some((a) => /^\/s/i.test(a) || /^-r(ec?u?r?s?e?)?$/i.test(a))) return KEEP;
  }
  if (program === "find") {
    const runs = args.findIndex((a) => /^-(exec|execdir|ok|okdir)$/.test(a));
    const runsName = runs >= 0 ? programName(args[runs + 1] ?? "") : "";
    if (args.includes("-delete") || ["rm", "unlink", "shred"].includes(runsName)) return KEEP;
    if (runs >= 0) {
      const inner = checkWords(args.slice(runs + 1).filter((a) => !["{}", ";", "+"].includes(a)), options);
      if (inner) return inner;
      if (READERS.test(runsName) && !narrowFind(args)) return SEARCH;
    }
  }
  if (viaXargs && READERS.test(program) && pipedFrom && programName(pipedFrom[0]) !== "git" && !narrowFind(pipedFrom)) return SEARCH;

  if (SEARCHERS.has(program) && (has(args, "rR", "--recursive", "--dereference-recursive") || ["ag", "ack"].includes(program))) {
    // Searching named folders, such as `grep -r text src`, is fine when no secret file is inside them.
    const folders = has(args, "ef", "--regexp", "--file") ? [] : targets.slice(1);
    if (!folders.length || args.some(isSecretPath) || folders.some((folder) => mayHoldSecrets(resolve(options?.cwd ?? ".", folder)))) return SEARCH;
  }
  if (program === "rg" && has(args, "u.", "--hidden", "--no-ignore", "--no-ignore-vcs", "--unrestricted")) return SEARCH;
  if (program === "diff" && has(args, "rN", "--recursive")) return SEARCH;
  if (program === "findstr" && args.some((a) => /^\/\w*s/i.test(a))) return SEARCH;
  if (["select-string", "sls", "get-content", "gc"].includes(program)) {
    // In PowerShell a plain `*` does match .env.
    if (targets.some((a) => /(^|[\\/])\*$/.test(a)) || (pipedFrom && /^(get-childitem|gci|ls|dir)$/.test(programName(pipedFrom[0])) && !pipedFrom.some((a) => /\*\.\w+$/.test(a)))) return SEARCH;
  }

  // Naming a secret file at all, unless the command does not show what is in it.
  // The first word after grep, sed or jq is what to look for, not a file.
  const looksFor = /^(e|f)?grep$|^(rg|sed|awk|jq)$/.test(program) && !has(args, "e", "--regexp") ? targets[0] : undefined;
  const named = args.filter((a) => a !== looksFor && isSecretPath(a));
  if (!named.length || HARMLESS.has(program)) return false;
  // `cp .env.example .env` only writes the secret file.
  if (["cp", "copy", "copy-item", "mv", "move", "move-item"].includes(program) && named.length === 1 && targets.at(-1) === named[0]) return false;
  if (program === "find") return false;
  return HIDE;
}

// Is there a secret file anywhere in this folder? A folder that cannot be read counts as yes.
function mayHoldSecrets(path) {
  try {
    if (!statSync(path).isDirectory()) return isSecretPath(path);
    return readdirSync(path, { withFileTypes: true }).some(
      (entry) => isSecretPath(entry.name) || (entry.isDirectory() && !["node_modules", ".git"].includes(entry.name) && mayHoldSecrets(join(path, entry.name))),
    );
  } catch {
    return true;
  }
}

// Does `find` (or a listing) look only for named kinds of file that are not secret ones?
function narrowFind(words) {
  const at = words.findIndex((a) => /^-i?name$/.test(a));
  return at >= 0 && words[at + 1] !== "*" && !isSecretPath(words[at + 1] ?? "");
}

// Returns the reason to refuse, or false.
function checkCommand(command, options) {
  const commands = splitCommands(command, options);
  // After a `cd`, folder names in the rest of the line can no longer be looked up, so searches there are refused.
  if (commands.some((words) => words[0] === "cd")) options = { ...options, cwd: "/nowhere" };
  for (let i = 0; i < commands.length; i++) {
    const found = checkWords(commands[i], options, commands[i - 1]?.pipedInto ? commands[i - 1] : undefined);
    if (found) return found;
  }
  return false;
}

// ---------- Reminder: run the reviewer helpers before a larger push ----------

const REVIEWERS = ["privacy-security-reviewer", "spec-compliance-checker"];
const LARGE = 200; // changed lines

const git = (cwd, ...args) => execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();

const isPush = (command, options) =>
  splitCommands(command, options).some((words) => programName(words[0]) === "git" && words.includes("push") && !words.includes("--dry-run"));

function reviewState(cwd) {
  const file = join(git(cwd, "rev-parse", "--absolute-git-dir"), "blueprint-reviews.json");
  let seen = {};
  try {
    seen = JSON.parse(readFileSync(file, "utf8"));
  } catch {
    // No reviews noted yet.
  }
  return { file, seen };
}

function noteReview(cwd, name) {
  const { file, seen } = reviewState(cwd);
  mkdirSync(join(file, ".."), { recursive: true });
  writeFileSync(file, JSON.stringify({ ...seen, [name]: git(cwd, "rev-parse", "HEAD") }));
}

// The number of lines changed between two commits, leaving out the package list that npm writes.
function changedLines(cwd, from) {
  return git(cwd, "diff", "--numstat", from, "HEAD", "--", ".", ":(exclude)package-lock.json")
    .split("\n")
    .reduce((sum, line) => sum + (parseInt(line) || 0) + (parseInt(line.split("\t")[1]) || 0), 0);
}

// Refuses the first push of a larger change that the helpers have not seen. After that it leaves the choice to the owner.
function checkPush(cwd) {
  let base;
  try {
    base = git(cwd, "merge-base", "HEAD", "@{upstream}");
  } catch {
    return null; // The first push of a new project or branch: nothing to compare with.
  }
  if (changedLines(cwd, base) < LARGE) return null;
  const { seen } = reviewState(cwd);
  const missing = REVIEWERS.filter((name) => {
    try {
      return !seen[name] || changedLines(cwd, seen[name]) >= LARGE;
    } catch {
      return true;
    }
  });
  if (!missing.length) return null;
  const head = git(cwd, "rev-parse", "HEAD");
  if (seen.reminded !== head) {
    noteReview(cwd, "reminded");
    return {
      decision: "deny",
      reason: `This is a larger change (${LARGE} lines or more) and these reviewer helpers have not checked it: ${missing.join(", ")}. Run them now, tell the owner what they found, then push again. If a helper cannot start, tell the owner that; the next push will ask them to decide.`,
    };
  }
  return { decision: "ask", reason: `Not yet checked by: ${missing.join(", ")}. This is a larger change. Choose No to have Claude run the reviewer helpers first, or Yes to push without them.` };
}

// ---------- Where Claude Code calls in ----------

export function decide(event) {
  const { hook_event_name: name, tool_name: tool, tool_input: input = {}, cwd = process.cwd() } = event;
  if (name === "SubagentStop") {
    if (REVIEWERS.includes(event.agent_type)) noteReview(cwd, event.agent_type);
    return null;
  }
  if (tool === "Bash" || tool === "PowerShell" || tool === "Monitor") {
    const command = String(input.command ?? "");
    const options = { backslashEscapes: tool !== "PowerShell", cwd };
    const reason = checkCommand(command, options);
    if (reason) return { decision: "deny", reason };
    if (isPush(command, options)) {
      try {
        return checkPush(cwd);
      } catch {
        return null; // Not a Git folder: Git itself will say so.
      }
    }
    return null;
  }
  const paths = [input.file_path, input.path, input.glob].filter(Boolean);
  if (tool === "Glob") return null; // Lists names, not contents.
  return ["Read", "Grep"].includes(tool) && paths.some(isSecretPath) ? { decision: "deny", reason: HIDE } : null;
}

function main() {
  let result;
  try {
    result = decide(JSON.parse(readFileSync(0, "utf8")));
  } catch (error) {
    // If the lock itself breaks, block rather than let everything through.
    process.stderr.write(`The settings lock could not check this, so it was blocked: ${error.message}`);
    process.exit(2);
  }
  if (!result) return;
  process.stdout.write(
    JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: result.decision, permissionDecisionReason: result.reason } }),
  );
}

// Run by Claude Code, not loaded by the tests.
if (/[\\/]lock\.mjs$/.test(process.argv[1] ?? "")) main();
