---
name: setup-project
description: Set up a new project made from the project blueprint, with its safeguards and docs. Run once, right after creating the project from the blueprint template.
disable-model-invocation: true
---

# Setup project

**0.1** Version 1.4, 20 December 2026. Follows blueprint/PLAN.md sections 1 and 5.

**0.2** The person running this is a non-technical product manager. Explain every step in plain English with an everyday analogy, spell out every acronym the first time, and give one small action at a time. Never say something works unless you ran it.

## 1. Safety first

**1.1** Refuse to run inside the blueprint itself. Run `git remote get-url origin`. If the address ends in `/vibecode-repo-template` or `/vibecode-repo-template.git`, stop and say: "This is the blueprint itself. Make a new repository with GitHub's 'Use this template' button, open that one, and run /setup-project there." If there is no remote at all, carry on.

**1.2** Check that the folder still holds the blueprint's files: `templates/` and `blueprint/PLAN.md`. If `templates/` is missing, stop: the setup has already run here.

**1.3** Never overwrite a file the person made. The only files removed are the blueprint's own files listed in 4.1, and only after the person approves the plan in 3.2.

## 2. Check what is installed

**2.1** Run `git --version`, `node --version` and `npm --version`. Node.js must be version 22 or newer.

**2.2** Run `git config user.name` and `git config user.email`. If either is empty, help the person set them, suggesting GitHub's private noreply address.

**2.3** If anything is missing, say plainly what it is, why it is needed and where to get it (the blueprint's README section 2), then stop until it is fixed.

## 3. Ask, then show the plan

**3.1** Ask three questions, one at a time: the app's name; whether it is a web app (React with Vite) or a server (Node.js); and one sentence on what the app is for.

**3.2** Show the plan in plain English: the files that will be removed (4.1), the files that will be added (4.2), the packages that will be installed (5.1), and the safety checks the person will watch fail on purpose (section 7). Wait for a clear yes before changing anything.

## 4. Swap the blueprint's files for the project's

**4.1** Before removing anything, read the blueprint version from the first lines of `blueprint/PLAN.md` ("Version X.Y"). Then remove the blueprint's own files: the whole `blueprint/` folder, the placeholder `CLAUDE.md`, `README.md`, `LICENSE`, `package.json`, `package-lock.json`, and, if present, `node_modules/`.

**4.2** Copy everything inside `templates/` into the project folder, keeping the same layout and including files whose names start with a dot, but leave out `templates/_stacks/`. Then copy the contents of `templates/_stacks/web/` or `templates/_stacks/server/`, matching the answer in 3.1.

**4.3** Fill in every blank: `{{APP_NAME}}` (the name as given), `{{APP_SLUG}}` (the name in lower case with hyphens, for example `weather-buddy`), `{{DATE}}` (today, written like "15 December 2026"), `{{BLUEPRINT_VERSION}}` (from 4.1), `{{STACK}}` ("React web app built with Vite" or "Node.js server") and `{{BUILD_COMMAND}}` (`vite build` for a web app, `tsc` for a server).

**4.4** Write the sentence from 3.1 into section 1.1 of `docs/APP-SPEC.md`. Leave the rest of APP-SPEC.md for the person to fill in with Claude later, starting with the screen flow (section 5) and then the screen questions for every screen (`.claude/skills/screen-questions/`).

**4.5** Remove `templates/` and this setup command (`.claude/skills/setup-project/`). Keep `.claude/skills/update-from-blueprint/` and `.claude/skills/screen-questions/`.

**4.6** Search the project for any `{{` left over. There must be none.

**4.7** Write a short `README.md` for the app: its name, the sentence from 3.1, and "Made from project blueprint vX.Y".

## 5. Install the tools

**5.1** Ask before installing. Then run, for every project: `npm install --save-dev typescript eslint @eslint/js typescript-eslint vitest secretlint @secretlint/secretlint-rule-preset-recommend @types/node`.

**5.2** For a web app, also run `npm install react react-dom` and `npm install --save-dev vite @vitejs/plugin-react @types/react @types/react-dom`.

**5.3** Explain any warnings in plain English. If an install fails, explain the cause before trying a fix.

## 6. Run the check

**6.1** Run `npm run check`. It runs the style check, the type check, the tests (including the docs health check in `tests/`), the build and the secret scan.

**6.2** If anything fails, explain the cause, fix it in the smallest way, and run the check again until it passes.

## 7. Watch each safety check fail on purpose, then pass

**7.1** Explain that a smoke alarm is only trusted after you have seen it go off. For each check below, make the break, run the check with the person watching, show the failure, undo the break, and run the check again to show it passes.

**7.2** A failing test: add `tests/broken.test.ts` with a test that expects 1 + 1 to equal 3. Then delete the file.

**7.3** A fake secret: add `fake-secret.txt` holding a made-up key in the shape of a real one, for example `ghp_` followed by 36 made-up letters and numbers. The secret scan must catch it. Then delete the file.

**7.4** A broken document: remove the version line from `docs/KNOWN-ISSUES.md`. The docs health check must fail. Then put it back.

**7.5** A blocked command: settings only take effect in a new session, so ask the person to start a new Claude Code session in this folder and ask Claude there to read a made-up `.env` file (create it first with `EXAMPLE_KEY=made-up`). The read must be refused. Then delete `.env`. If the person prefers, leave this one for later and list it in the checklist as not yet watched.

## 8. Save to GitHub

**8.1** Ask before committing. Commit everything with the message "Set up project from blueprint vX.Y".

**8.2** Ask before pushing. After the push, show the person where to watch the automatic check run: the "Actions" tab of the repository on GitHub.

## 9. Final checklist

**9.1** End with a filled-in checklist in three parts, marking each item passed, failed, untested or still to do.

**9.2** Setup once: prerequisites checked; blueprint files swapped; blanks filled; packages installed; check passing on this computer; each safety check watched failing and passing (7.2 to 7.5); first commit pushed; check passing on GitHub.

**9.3** Every task: start by reading PROGRESS.md and KNOWN-ISSUES.md; walk every new or changed screen through the screen questions; agree tests from APP-SPEC.md before code; run `npm run check` before every push; update PROGRESS.md at the end of the session.

**9.4** Risky changes: ask before pushing, installing, deleting or merging; run both reviewer helpers in `.claude/agents/` before pushing a larger change; never put real keys anywhere but `.env`.

**9.5** Still the person's to do: describe the app in `docs/APP-SPEC.md` with Claude, first the screen flow, then every screen through the screen questions; optionally, once others join, turn on GitHub branch protection for `main` (this may need the repository to be public or on a paid GitHub plan).
