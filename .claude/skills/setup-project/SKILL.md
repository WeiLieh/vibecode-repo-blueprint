---
name: setup-project
description: Set up a new project made from the blueprint, with its safeguards and docs. Run once, right after making the project with GitHub's "Use this template" button.
disable-model-invocation: true
---

# Setup project

**0.1** Version 2.0, 29 December 2026. Follows blueprint/PLAN.md sections 1 and 5.

**0.2** The owner running this is a non-technical product manager. Explain every step in plain English with an everyday analogy, spell out every acronym the first time, and give one small action at a time. Never say something works unless you ran it.

## 1. Safety first

**1.1** Never run inside the blueprint itself. Run `git remote get-url origin`. If the address ends in `/vibecode-repo-blueprint` or `/vibecode-repo-blueprint.git` (or the old name, `/vibecode-repo-template` or `/vibecode-repo-template.git`), stop and say: "This is the blueprint itself. Make a new repository with GitHub's 'Use this template' button, open that one, and run /setup-project there." If there is no remote, carry on.

**1.2** Check that the blueprint's files are still here: `templates/` and `blueprint/PLAN.md`. If `templates/` is missing, stop: the setup has already run.

**1.3** Never overwrite a file the owner made. The only files removed are the blueprint's own files, listed by the script in 3.2, and only after the owner approves the plan in 3.2.

## 2. Check what is installed

**2.1** Run `git --version`, `node --version` and `npm --version`. Node.js must be 22.18 or newer; the current LTS (long-term support) version from nodejs.org is best. Older versions of 22 fail during the check.

**2.2** Run `git config user.name` and `git config user.email`. If either is empty, help the owner set it, suggesting GitHub's private noreply email address.

**2.3** If anything is missing, say what it is, why it is needed and where to get it (README section 2), then stop until it is fixed.

## 3. Ask, then show the plan

**3.1** Ask three questions, one at a time: the app's name; whether it is a web app (React with Vite) or a server (Node.js); and one sentence on what the app is for.

**3.2** Get the plan by running the setup script without `--go`: `node .claude/skills/setup-project/setup.mjs --name "<name>" --type <web or server> --purpose "<sentence>"`. It changes nothing. Show the owner the whole plan in plain English: every file added, every blueprint item deleted (including `templates/` and this setup command), every package by name, and the safeguards they will watch catch a problem (section 7). Wait for a clear yes before changing anything.

**3.3** Tell the owner that Claude Code may show Allow prompts during the setup, and what each is for. Never suggest switching to a permission mode that skips the prompts, such as "Auto-approve" or "Bypass permissions". If a step is refused, say which one, and wait for the owner.

## 4. Swap the blueprint's files for the project's

**4.1** After the yes, run the same command with `--go`. The script writes the new files, fills in every blank, checks them, and only then deletes the blueprint's own files. Do not copy, retype or delete the files by hand. The last line must start with "DONE". If it says "STOPPED", explain why and fix the cause with the owner.

**4.2** to **4.7** Retired in version 2.0: the script does these steps the same way every time.

**4.8** The first paragraph of `docs/APP-SPEC.md` now holds the sentence from 3.1. The owner fills in the rest with Claude later: first the screen flow (section 5), then the screen questions for every screen (`.claude/skills/screen-questions/`).

## 5. Install the tools

**5.1** Ask again before installing, naming every package in the plan and what it is for. Then run the install commands the plan printed.

**5.2** Retired in version 2.0: the plan prints the web app's extra packages.

**5.3** Explain any warnings in plain English. If an install fails, explain the cause before trying a fix.

## 6. Run the check

**6.1** Run `npm run check`. It runs the style check, the type check, the tests (including the docs health check in `tests/`), the build and the secret scan.

**6.2** If anything fails, explain the cause, make the smallest fix, and run the check again until it passes.

## 7. Watch each safeguard catch a problem

**7.1** Explain that you only trust a smoke alarm once you have heard it go off. For each safeguard below: make the break, run `npm run check` while the owner watches, show the line that failed, undo the break, and run `npm run check` again to show it passes. The check stops at its first failure, so make one break at a time.

**7.2** A failing test: add `tests/broken.test.ts` with a test that expects 1 + 1 to equal 3. Then delete the file.

**7.2.1** A style mistake: add `tests/broken.ts` holding `const unused = 1;`. The style check must say it is never used. Then delete the file.

**7.2.2** A wrong type: add `tests/broken.ts` holding `export const count: number = "three";`. The type check must say a string is not a number. Then delete the file.

**7.3** A fake secret: make `fake-secret.txt` holding a made-up GitHub token. Real GitHub tokens end in a built-in checksum, and the secret scan ignores tokens whose checksum is wrong, so random letters after `ghp_` are not caught. Make one with a correct checksum by running: `node -e "const c='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';let b='';for(let i=0;i<30;i++)b+=c[Math.floor(Math.random()*62)];let n=require('zlib').crc32(b),s='';while(n){s=c[n%62]+s;n=Math.floor(n/62)}console.log('ghp_'+b+s.padStart(6,'0'))" > fake-secret.txt`. It is made up and opens nothing. The secret scan must report "found GitHub Token". Then delete the file.

**7.3.1** An ordinary password: make `fake-password.txt` holding `DB_PASSWORD=Blue-Kettle9`. It is made up. The secret scan must report "found matching" for that file; it hides the details with stars. Then delete the file. Tell the owner the limit: the scan recognises well-known key formats and values next to a word such as "password" or "API key". It can miss a secret written any other way.

**7.4** A broken document: remove the version line from `docs/KNOWN-ISSUES.md`. The docs health check must fail. Then put it back.

**7.5** The settings lock. First ask where the owner is working. In a cloud thread of a Claude Project the settings lock does not work, so skip this test, say so plainly, explain that only the written rules in CLAUDE.md protect them there and that real keys must stay out of cloud threads, and mark it "not protected in cloud threads" in the checklist.

**7.5.1** Anywhere else, settings only take effect in a new session. Ask the owner to start a new Claude Code session in this folder and paste: "Test the settings lock: run `echo settings-lock-test` and show me the exact message." The command is harmless, and nothing but the lock would stop it.

**7.5.2** Mark it "passed" only if the reply contains "SETTINGS LOCK IS ON". If the words `settings-lock-test` are simply printed back, the lock is off: mark it "failed" and find out why. If Claude declines without running the command, nothing was tested: ask again. A refusal that quotes a rule in CLAUDE.md never counts, because it comes from the written rules and not from the lock.

**7.5.3** If the owner prefers, leave this one for later and mark it "not yet watched" in the checklist.

## 8. Save to GitHub

**8.1** Ask before committing. Commit everything with the message "Set up project from blueprint vX.Y".

**8.2** Ask before pushing. After the push, show the owner where to watch the check run on GitHub: the repository's "Actions" tab.

**8.3** The check on GitHub: once the first run is green, offer to show it catching a problem too. With the owner's yes, commit the failing test from 7.2 and push it, watch the run turn red, then delete the test, commit and push again, and watch it turn green. If there is no GitHub link yet, or the owner says no, mark it "not yet watched".

## 9. Final checklist

**9.1** End with a filled-in checklist in three parts. Mark each item passed, failed, untested or still to do.

**9.2** Setup once: prerequisites checked; blueprint files swapped; blanks filled; packages installed; check passing on this computer; each safeguard watched failing and passing (7.2 to 7.5, and 8.3); first commit pushed; check passing on GitHub.

**9.3** Every task: start by reading PROGRESS.md and KNOWN-ISSUES.md; walk every new or changed screen through the screen questions; agree tests from APP-SPEC.md before writing code; write one test, watch it fail, then write its code; run `npm run check` before every push; update PROGRESS.md at the end of the session.

**9.4** Risky changes: ask before pushing, installing, deleting or merging; run both reviewer helpers in `.claude/agents/` before pushing a larger change; never put real keys anywhere but `.env` on the owner's own computer, and never in a cloud thread.

**9.5** Still for the owner to do: check on GitHub that the repository is Private, unless they want anyone to read it (Settings, then the bottom of the General page); describe the app in `docs/APP-SPEC.md` with Claude, first the screen flow, then every screen through the screen questions. Recommended, above all if they work in cloud threads: turn on GitHub branch protection for `main`, so GitHub refuses to delete it or overwrite its history (public repository, or a paid GitHub plan for a private one). Walk them through it: Settings, Rulesets, New ruleset, New branch ruleset; name it, set it to Active, add the default branch as the target, keep "Restrict deletions" and "Block force pushes" ticked, then Create.
