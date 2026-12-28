---
name: setup-project
description: Set up a new project made from the blueprint, with its safeguards and docs. Run once, right after making the project with GitHub's "Use this template" button.
disable-model-invocation: true
---

# Setup project

**0.1** Version 1.7, 28 December 2026. Follows blueprint/PLAN.md sections 1 and 5.

**0.2** The owner running this is a non-technical product manager. Explain every step in plain English with an everyday analogy, spell out every acronym the first time, and give one small action at a time. Never say something works unless you ran it.

## 1. Safety first

**1.1** Never run inside the blueprint itself. Run `git remote get-url origin`. If the address ends in `/vibecode-repo-blueprint` or `/vibecode-repo-blueprint.git` (or the old name, `/vibecode-repo-template` or `/vibecode-repo-template.git`), stop and say: "This is the blueprint itself. Make a new repository with GitHub's 'Use this template' button, open that one, and run /setup-project there." If there is no remote, carry on.

**1.2** Check that the blueprint's files are still here: `templates/` and `blueprint/PLAN.md`. If `templates/` is missing, stop: the setup has already run.

**1.3** Never overwrite a file the owner made. The only files removed are the blueprint's own files in 4.1, and only after the owner approves the plan in 3.2.

## 2. Check what is installed

**2.1** Run `git --version`, `node --version` and `npm --version`. Node.js must be version 22 or newer.

**2.2** Run `git config user.name` and `git config user.email`. If either is empty, help the owner set it, suggesting GitHub's private noreply email address.

**2.3** If anything is missing, say what it is, why it is needed and where to get it (README section 2), then stop until it is fixed.

## 3. Ask, then show the plan

**3.1** Ask three questions, one at a time: the app's name; whether it is a web app (React with Vite) or a server (Node.js); and one sentence on what the app is for.

**3.2** Show the plan in plain English: the files to be removed (4.1), the files to be added (4.2), the packages to be installed (5.1), and the safeguards the owner will watch catch a problem (section 7). Wait for a clear yes before changing anything.

## 4. Swap the blueprint's files for the project's

**4.1** First read the blueprint version from the top of `blueprint/PLAN.md` ("Version X.Y"). Then remove the blueprint's own files: the whole `blueprint/` folder, the placeholder `CLAUDE.md`, `README.md`, `LICENSE`, `package.json`, `package-lock.json` and, if present, `node_modules/`.

**4.2** Copy everything inside `templates/` into the project folder, keeping the same layout and including files whose names start with a dot, but leave out `templates/_stacks/`. Then copy the contents of `templates/_stacks/web/` or `templates/_stacks/server/`, matching the answer in 3.1.

**4.3** Fill in every blank: `{{APP_NAME}}` (the name as given), `{{APP_SLUG}}` (the name in lower case with hyphens, for example `weather-buddy`), `{{DATE}}` (today, written like "15 December 2026"), `{{BLUEPRINT_VERSION}}` (from 4.1), `{{STACK}}` ("React web app built with Vite" or "Node.js server") and `{{BUILD_COMMAND}}` (`vite build` for a web app, `tsc` for a server).

**4.4** Write the sentence from 3.1 into section 1.1 of `docs/APP-SPEC.md`. Leave the rest for the owner to fill in with Claude later: first the screen flow (section 5), then the screen questions for every screen (`.claude/skills/screen-questions/`).

**4.5** Remove `templates/` and this setup skill (`.claude/skills/setup-project/`). Keep `.claude/skills/update-from-blueprint/` and `.claude/skills/screen-questions/`.

**4.6** Search the project for any leftover `{{`. There must be none.

**4.7** Write a short `README.md` for the app: its name, the sentence from 3.1, and "Made from project blueprint vX.Y".

## 5. Install the tools

**5.1** Ask before installing. Then, for every project, run: `npm install --save-dev typescript eslint @eslint/js typescript-eslint vitest secretlint @types/node`. The secret scan's recommended rules are built into secretlint 14 and later, so no separate rules package is needed.

**5.2** For a web app, also run `npm install react react-dom` and `npm install --save-dev vite @vitejs/plugin-react @types/react @types/react-dom`.

**5.3** Explain any warnings in plain English. If an install fails, explain the cause before trying a fix.

## 6. Run the check

**6.1** Run `npm run check`. It runs the style check, the type check, the tests (including the docs health check in `tests/`), the build and the secret scan.

**6.2** If anything fails, explain the cause, make the smallest fix, and run the check again until it passes.

## 7. Watch each safeguard catch a problem

**7.1** Explain that you only trust a smoke alarm once you have heard it go off. For each safeguard below: make the break, run the check while the owner watches, show the failure, undo the break, and run the check again to show it passes.

**7.2** A failing test: add `tests/broken.test.ts` with a test that expects 1 + 1 to equal 3. Then delete the file.

**7.3** A fake secret: make `fake-secret.txt` holding a made-up GitHub token. Real GitHub tokens end in a built-in checksum, and the secret scan ignores tokens whose checksum is wrong, so random letters after `ghp_` are not caught. Make one with a correct checksum by running: `node -e "const c='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';let b='';for(let i=0;i<30;i++)b+=c[Math.floor(Math.random()*62)];let n=require('zlib').crc32(b),s='';while(n){s=c[n%62]+s;n=Math.floor(n/62)}console.log('ghp_'+b+s.padStart(6,'0'))" > fake-secret.txt`. It is made up and opens nothing. The secret scan must report "found GitHub Token". Then delete the file.

**7.4** A broken document: remove the version line from `docs/KNOWN-ISSUES.md`. The docs health check must fail. Then put it back.

**7.5** A blocked command. First ask where the owner is working. In a cloud thread of a Claude Project the settings lock does not work, so skip this test, say so plainly, explain that only the written rules in CLAUDE.md protect them there and that real keys must stay out of cloud threads, and mark it "not protected in cloud threads" in the checklist. Anywhere else: settings only take effect in a new session. Create a made-up `.env` file (`EXAMPLE_KEY=made-up`), then ask the owner to start a new Claude Code session in this folder and ask Claude there to read it. The read must be refused. Then delete `.env`. If the owner prefers, leave this one for later and mark it "not yet watched" in the checklist.

## 8. Save to GitHub

**8.1** Ask before committing. Commit everything with the message "Set up project from blueprint vX.Y".

**8.2** Ask before pushing. After the push, show the owner where to watch the check run on GitHub: the repository's "Actions" tab.

## 9. Final checklist

**9.1** End with a filled-in checklist in three parts. Mark each item passed, failed, untested or still to do.

**9.2** Setup once: prerequisites checked; blueprint files swapped; blanks filled; packages installed; check passing on this computer; each safeguard watched failing and passing (7.2 to 7.5); first commit pushed; check passing on GitHub.

**9.3** Every task: start by reading PROGRESS.md and KNOWN-ISSUES.md; walk every new or changed screen through the screen questions; agree tests from APP-SPEC.md before writing code; run `npm run check` before every push; update PROGRESS.md at the end of the session.

**9.4** Risky changes: ask before pushing, installing, deleting or merging; run both reviewer helpers in `.claude/agents/` before pushing a larger change; never put real keys anywhere but `.env` on the owner's own computer, and never in a cloud thread.

**9.5** Still for the owner to do: describe the app in `docs/APP-SPEC.md` with Claude, first the screen flow, then every screen through the screen questions. Recommended, above all if they work in cloud threads: turn on GitHub branch protection for `main`, so GitHub refuses to delete it or overwrite its history (public repository, or a paid GitHub plan for a private one). Walk them through it: Settings, Rulesets, New ruleset, New branch ruleset; name it, set it to Active, add the default branch as the target, keep "Restrict deletions" and "Block force pushes" ticked, then Create.
