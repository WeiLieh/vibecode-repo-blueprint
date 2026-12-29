# Blueprint: one-command setup plan

**0.1** Version 0.26, 29 December 2026. The change log is in section 7. This file, in the blueprint on GitHub, is the master copy (see 5.1).

**0.2** This file says what we build, the rules it follows, and the fixed steps to build it (section 6). Where we left off is in [PROGRESS.md](PROGRESS.md). Open questions and past decisions are in [DECISIONS.md](DECISIONS.md).

**0.3** Terms used in every blueprint file. The blueprint: this repository, the master copy that new projects are made from. Templates: the files in `templates/` that the setup copies into a new project. A GitHub template repository, or "Use this template": only GitHub's feature for copying a repository. A project: a repository made from the blueprint. The app: what is built in a project. The owner: the person who runs the setup and owns the project. A user: someone who uses the finished app. Safeguards: the protections the setup adds, such as tests, the secret scan, the docs health check and the settings lock. The check: `npm run check`.

## 1. How /setup-project behaves

**1.1** The owner is assumed to be a non-technical product manager. `/setup-project` sets up a new project one step at a time. It explains each step in plain English with an everyday analogy, spells out every acronym, and over-explains rather than under-explains.

**1.2** It never changes a file before showing the plan and getting approval.

**1.3** It never overwrites an existing file; it shows the difference instead. The one exception is removing the blueprint's own files (5.5), which it lists and asks about first.

**1.4** It detects the stack first, then uses engineering judgement to pick simple, well-supported tools for linting, testing and secret scanning, and explains the trade-offs.

**1.5** It uses made-up data only, and never puts secrets in files or chat.

**1.6** It proves each safeguard works: it breaks something on purpose (a failing test, a style mistake, a wrong type, a fake key, a made-up password, a broken document, a blocked command, a red check on GitHub), the owner watches the safeguard catch it, and then it undoes the break.

**1.7** It checks the official documentation for anything that may have changed.

**1.8** It never says something works unless it was run. Anything untested is marked as such in the final checklist (3.2).

**1.9** Before anything else, it checks the prerequisites listed in the README (5.7), and says plainly what is missing and how to get it.

**1.10** It refuses to run inside the blueprint itself, so it can never remove the blueprint's own files.

## 2. Goal

**2.1** The owner makes a new project from the blueprint (5.4) and types one command, `/setup-project`. It gives any new JavaScript, React or Node.js project the same safeguards: the files in 3.1 and the rules in section 4. The owner then describes the app in APP-SPEC.md (4.4), and the app is built under those rules.

**2.2** A second command, `/update-from-blueprint`, brings an existing project up to the latest blueprint. It compares the files section by section, shows the differences, and changes nothing until approved.

**2.3** The setup is done when every item in the final checklist (3.2) passes and every safeguard has been proved as in 1.6.

**2.4** Not in version 1: automatic AI reviewers on GitHub, because they cost money and need an access key.

## 3. Output

**3.1** The setup creates these files in the new project, all committed to Git:

```
CLAUDE.md                        Role, Goal, Output, Guardrails, Extra Context; 100 lines at most; carries a "blueprint vX.Y" line
.claude/settings.json            the settings lock: allow, ask and deny rules
.claude/hooks/lock.mjs           the settings lock's script: catches other ways of doing what the rules deny (4.1.5); lock.d.mts describes it to the type check
.claude/skills/update-from-blueprint/SKILL.md   /update-from-blueprint (2.2), with compare.mjs, which lists every file that differs
.claude/skills/screen-questions/SKILL.md        the requirement questions asked for every screen (4.4.6)
.claude/agents/
  privacy-security-reviewer.md   read-only reviewer helper
  spec-compliance-checker.md     read-only reviewer helper
.github/
  workflows/check.yml            runs the check on every push and pull request, with read-only permissions
  pull_request_template.md       tick-boxes: check passed, reviewers run, test count kept
docs/
  APP-SPEC.md  CONTEXT.md  PROGRESS.md  KNOWN-ISSUES.md  ERROR-LOG.md
  archive/                       old and resolved entries move here, each stating the version it came from
tests/docs-health.test.ts        docs health check: broken links, required files, size limits, version lines, repeated numbers, bullets, CLAUDE.md headings in order
tests/docs-health.ts             the rules the docs health check uses
tests/settings-lock.test.ts      what the settings lock must block, and what it must leave alone
tests/spec-links.test.ts         finds switched-off tests, and tests for requirements the spec does not have (rules in spec-links.ts)
package.json                     the check = lint + type check + tests + build + secret scan
eslint.config.js  tsconfig.json  .secretlintrc.json  .secretlintignore   settings for each tool
.gitignore  .gitattributes  .env.example   keep .env, personal settings and build output out of Git
README.md                        the app's own short README
plus the starter files for a web app (React with Vite) or a server (Node.js), from templates/_stacks/
```

**3.2** The setup ends with a filled-in checklist in three parts (setup once, every task, risky changes). It says what passed, what failed, what is untested and what is still for the owner to do. One recommended step for the owner: turn on GitHub branch protection for `main`, so GitHub refuses to delete it or overwrite its history. Once others join, it can also require a pull request and a passing check before merging. This may need the project's repository to be public or on a paid GitHub plan.

**3.3** Each of the five docs files has one job.

**3.3.1** APP-SPEC.md says what the app does: the goal, the users, the screen flow, the requirements grouped by screen, and what "done" looks like (4.4).

**3.3.2** CONTEXT.md says how the app is built: the technology choices, such as frameworks, services and hosting, and why each was chosen.

**3.3.3** PROGRESS.md is the handoff note: where the last session left off and what comes next.

**3.3.4** KNOWN-ISSUES.md lists open problems and anything untested, until they are fixed.

**3.3.5** ERROR-LOG.md records each fixed bug, its cause and the test that now guards it (4.2.5).

## 4. Rules built into each project

### 4.1 Lock and sign

**4.1.1** Any rule whose breach could cause real damage gets a lock (in the settings or on GitHub) and a sign (in CLAUDE.md). A rule that needs judgement gets a tick-box in the pull request template.

**4.1.2** Work may go straight to `main`, but the check must pass before every push. Pull requests are optional. The settings start strict. Allow: the check and read-only Git commands. Ask: `git push`, package installs, deleting a single file, merging. Deny: reading `.env` and other common password files (including through terminal commands such as `cat` or a search), force-pushing, deleting whole folders, throwing away unsaved edits or stashed work, force-deleting a branch, `git clean`, `git reset --hard`, and a placeholder folder for owner-only files. Personal settings (`.claude/settings.local.json`) stay out of Git.

**4.1.3** Each lock has a matching sign in CLAUDE.md that says why, and tells Claude to stop and ask rather than look for a workaround. When an app first gets a deploy command, it gets a lock (ask or deny) and a sign in the same change.

**4.1.4** The settings lock does not work in cloud threads of a Claude Project, because Claude Code ignores a repository's permission rules there. The signs in CLAUDE.md still apply but rely on Claude following them. So each project's CLAUDE.md says to act as if the lock were on, real keys never go into a cloud thread, and GitHub branch protection guards `main` from outside Claude.

**4.1.5** Permission rules match the wording of a command, so they miss other ways of writing it. A script that Claude Code runs before each command, file read and search (`.claude/hooks/lock.mjs`) closes the gaps found by testing. It has its own tests in every project. It is a safety net, not a wall: it cannot see inside a script file that a command runs. `echo settings-lock-test` is a harmless command that it always blocks, so anyone can see whether the lock is on.

**4.1.6** A larger push (200 changed lines or more) that the reviewer helpers have not seen is stopped once with a reminder; after that the owner decides.

### 4.2 Test-Driven Development (TDD)

**4.2.1** All code is built with TDD, in short Red, Green, Refactor cycles. Red: write one small test for one behaviour and watch it fail for the right reason, since a test that has never failed may test nothing. Green: write only enough code to make it pass. Refactor: tidy only while all tests pass, and run them again afterwards.

**4.2.2** No code until APP-SPEC.md (4.4) is agreed and the owner has confirmed the tests, shown in plain English.

**4.2.3** Test behaviour (what the code does), not internal wiring. Cover normal use, mistakes and unusual input: empty, too large, repeated or out of order.

**4.2.4** Tests are independent, fast and repeatable. A test that expects a refusal names exactly one reason, so it cannot pass for the wrong one.

**4.2.5** A bug fix starts with a failing test that reproduces the bug. The bug and its cause go in ERROR-LOG.md.

**4.2.6** Never weaken, skip or delete a test to get a green result; if a test looks wrong, explain why and ask. The test count never drops without the owner's approval, and each removed or rewritten test is listed with the reason.

**4.2.7** Work on one task at a time, and commit each time the tests are green.

**4.2.8** TDD covers logic that matters: calculations, rules and data handling. Layout, styling and throwaway experiments are exempt, and are listed as untested in KNOWN-ISSUES.md.

### 4.3 Documents

**4.3.1** Every document starts with a version line, for example "Version 1.3, 13 December 2026". Every update raises it: the number after the dot for an ordinary update, the number before the dot for a restructure.

**4.3.2** Every paragraph has a unique number, for example "see 4.2.5", and there are no bullet points. In a living document, numbers are permanent: a removed number is listed as retired and never reused. A draft may renumber.

**4.3.3** Keep documents small. Update in place, since Git keeps the history, and date each entry once. PROGRESS.md keeps the latest handoff and the last few sessions; KNOWN-ISSUES.md lists open items only.

**4.3.4** At the end of each session, old and resolved entries move to `docs/archive/` (approved in advance). This raises the live file's version, and each archive file states which version its entries came from.

**4.3.5** At the start of a session, Claude reads only PROGRESS.md and KNOWN-ISSUES.md.

**4.3.6** Decisions, reasons, plans, problems and approved requirements are written down the moment the owner states them, without a separate approval, because the owner may leave without ending the session.

### 4.4 The app spec (APP-SPEC.md)

**4.4.1** APP-SPEC.md says in plain English what is being built and what "done" looks like, so tests can be written from it and any change of scope is visible.

**4.4.2** It holds the goal, the users, the constraints, what is out of scope, the screen flow, the numbered requirements grouped by screen, the definition of done and dated change notes. Technology choices go in CONTEXT.md.

**4.4.3** Each requirement can be observed ("a parent can pause reminders"), holds one idea and has a permanent number. Each test names the requirement it checks, which is what the spec-compliance-checker compares.

**4.4.4** A spec change needs the owner's approval, a version bump and a dated change note.

**4.4.5** APP-SPEC.md has a size limit. Detailed rules move into small specs for each area only when needed. Tiny tasks, such as fixing a typo, need no new requirement.

**4.4.6** Every screen in the screen flow is walked through a fixed list of requirement questions (purpose, getting there, what it shows, states, inputs, actions, data rules, errors and edge cases, feedback, leaving, privacy and permissions, access and devices), then a whole-app pass for dead ends and contradictions. This happens before APP-SPEC.md is agreed, and again when a screen is added or changed. Each answer becomes a requirement and each unanswered question becomes an open question. The list lives in the screen-questions skill, CLAUDE.md carries the rule, and the spec-compliance-checker reports screens with gaps. Learned on a real app: a short feature list missed states and edge cases that the per-screen questions caught.

## 5. Where each piece lives

**5.1** The blueprint on GitHub is the master copy, and is marked as a GitHub template repository. It holds a neutral placeholder CLAUDE.md, the `blueprint/` folder (its working rules, PLAN.md, DECISIONS.md and PROGRESS.md), `/setup-project` and the templates.

**5.2** `/setup-project` lives at `.claude/skills/setup-project/SKILL.md`, so every project made from the blueprint has it straight away. It runs only when the owner types it (`disable-model-invocation: true`). Checked against the Claude Code documentation on 14 December 2026: skills are the recommended format for new commands, and older `.claude/commands/` files still work.

**5.2.1** The file work of the setup is done by a script next to it, `setup.mjs`, not by Claude copying files by hand, so every project comes out the same. It prints its plan first, and deletes the blueprint's files only after the new ones are written and checked.

**5.3** The templates live in `templates/`, laid out exactly as they will sit in a new project (3.1). The starter files for each kind of app live in `templates/_stacks/web/` and `templates/_stacks/server/`; only the chosen one is copied.

**5.4** A new project starts with GitHub's "Use this template" button, which makes a fresh repository with its own history and no link back to the blueprint. The owner clones it, opens it in Claude Code and types `/setup-project`.

**5.5** The setup copies the templates into place, then removes the blueprint's own files: the `blueprint/` folder, the placeholder CLAUDE.md, README, LICENSE, the blueprint's test setup (`package.json`, `package-lock.json`, `node_modules/`), `templates/` and `/setup-project` itself. The new project then holds only its own files. `/update-from-blueprint` (2.2) stays.

**5.6** Nothing from the blueprint is installed on the owner's computer, and nothing depends on a personal file there: everything the setup needs is in the repository.

**5.7** The README is the front door for anyone new. It says what the blueprint is, lists every prerequisite, states the assumptions (the blueprint is public; Windows or Mac; JavaScript, React or Node.js; a non-technical product manager as the owner) and gives the quick start. The blueprint carries an MIT licence (LICENSE).

## 6. Build steps

**6.1** Clone the blueprint.

**6.2** Write the plan and the working rules (now in `blueprint/`).

**6.3** Review PLAN.md and CLAUDE.md, then make the first commit and push.

**6.4** In plan mode, propose how to build the templates and `/setup-project`.

**6.5** After approval, build them, one small piece at a time.

**6.6** Copy the blueprint into fake project 1 (a folder next to this one, never pushed), run the setup there, and watch each safeguard catch a problem, then pass (1.6).

**6.7** Do the same for fake project 2, following only the README, as a newcomer would. Anything that needs explaining beyond the README is a gap to fix.

**6.8** Compare the two, fix the gaps in the blueprint, mark it version 1.0 and commit.

**6.9** Mark the repository as a template on GitHub (Settings, then tick "Template repository").

## 7. Change log

**7.26** Version 0.26, 29 December 2026: descriptions matched to what version 0.25 does; no safeguard or rule changed. 4.1.2 lists everything the settings lock now blocks, the README explains `/update-from-blueprint` (4.5), the spec-compliance-checker's description says it reads the code as well as the tests, and PROGRESS and DECISIONS are brought up to date.

**7.25** Version 0.25, 29 December 2026: fixes for the failures found when every claim in the one-pager was tested against version 0.24. Settings lock: script added (4.1.5), `.env.example` can be read again, and other common password files are covered. Secret scan: rules added for ordinary passwords, keys and passwords in addresses. Setup: done by a script (5.2.1), asks for Node.js 22.18, tests the lock with a command only the lock can stop, and breaks the style check, type check and GitHub check too. Server starter: answers in a browser, and its check no longer fails the second time (the tests copied into `dist/` were run again). Both starters have `npm start`. Notes saved at once (4.3.6), one test at a time (CLAUDE template 4.2.2), reviewer reminder (4.1.6), spec link check (3.1), a 12-group table for every screen, and an update command that lists every changed file and always ends by offering to save.

**7.24** Version 0.24, 28 December 2026: 4.1.4 added. The settings lock does not work in cloud threads of a Claude Project, by Claude Code's design and not because of the starting folder, as 7.22 suggested. Projects now say so and rely on the written rules, no real keys in the cloud, and GitHub branch protection (3.2, DECISIONS 2.25).

**7.22** Version 0.22, 28 December 2026: from the first real app. /setup-project 7.3 now makes a fake GitHub token with a correct checksum, because the secret scan ignores tokens without one; 5.1 drops the secretlint rules package, now built into secretlint. The settings lock did not apply in a cloud session that started above the project folder; README 3.4 says so, and the lock stays untested inside the project folder.

**7.23** Version 0.23, 28 December 2026: the settings lock tested with Claude Code started inside the project folder (Windows, Claude Code 2.1.114). It blocked reading `.env`, `cat .env` and `rm -rf`. README 3.4 and PROGRESS 1.2 updated.

**7.21** Version 0.21, 20 December 2026: wording made consistent and plainer across every blueprint file and template; no rule or behaviour changed. 0.3 added, defining the terms: "blueprint" is the whole repository, "templates" are the files in `templates/`, the person is "the owner", and someone using the finished app is "a user". Commands are called by their names, `/setup-project` and `/update-from-blueprint`, and "safeguards" replaces "safety checks". The repository is renamed WeiLieh/vibecode-repo-blueprint (DECISIONS 2.24); the refusal check (1.10) recognises both the new and the old name, and `/update-from-blueprint` (2.2) uses the new address.

**7.20** Version 0.20, 20 December 2026: the repository is now WeiLieh/vibecode-repo-template and public (DECISIONS 2.22). The setup's refusal check (1.10) and the update command (2.2) use the new name.

**7.19** Version 0.19, 20 December 2026: made ready to share publicly. Personal details removed from the blueprint's working notes (4.4.6, 7.1, DECISIONS 2.8, 2.13, 2.20, 2.21); no rule changed.

**7.18** Version 0.18, 20 December 2026: per-screen requirement questions built in from the start (4.4.6, DECISIONS 2.21). New template skill `screen-questions`; APP-SPEC.md gains a screen flow section and groups requirements by screen; CLAUDE.md, the setup command, the PROGRESS template and the spec-compliance-checker point to it (3.1, 3.3.1, 4.4.2).

**7.1** Version 0.17, 14 December 2026: matched to a best-practice checklist. 4.1.2 denies deleting whole folders, `git clean`, `git reset --hard` and reading `.env` through terminal commands, while deleting a single file stays under ask; personal settings stay out of Git (3.1). 4.1.3 added: every lock has a sign that says why, and a future deploy command gets both (DECISIONS 2.20).

**7.2** Version 0.16, 14 December 2026: a fresh copy no longer shows blueprint-only content as the project's. The blueprint's working rules, PLAN, DECISIONS and PROGRESS moved into `blueprint/`, which /setup-project removes; the top-level CLAUDE.md is a neutral placeholder that says to run /setup-project (5.1, 5.5, 6.2).

**7.3** Version 0.15, 14 December 2026: matched to what was built. 3.1 lists the tool settings, starters and the health check's rules file; 5.3 adds the web and server starters; 5.5 adds the blueprint's own test setup to the files removed at setup.

**7.4** Version 0.14, 14 December 2026: lighter workflow. Work may go straight to main if the check passes before every push; pull requests and branch protection are optional (3.1, 3.2, 4.1.2).

**7.5** Version 0.13, 14 December 2026: command name fixed as /setup-project (2.1). 1.10 added: the setup refuses to run in the blueprint itself. 3.2 notes branch protection may need a public repo or a paid plan. 5.7 assumes the blueprint is public.

**7.6** Version 0.12, 14 December 2026: made shareable. 1.1 fixes the audience as non-technical product managers; 1.9 adds a prerequisites check; 5.6 drops the dependency on a personal style file; 5.7 adds the README and MIT licence; 5.5 removes LICENSE at setup; 6.7 tests the README alone.

**7.7** Version 0.11, 14 December 2026: 3.3 added, giving the one job of each of the five docs files.

**7.8** Version 0.10, 14 December 2026: SPEC.md renamed APP-SPEC.md (2.1, 3.1, 4.2.2, 4.4). LEARNING-LOG.md dropped, leaving five docs files (3.1).

**7.9** Version 0.9, 14 December 2026: matched to the owner's flow (make a repo from the template, type one command, then describe the app). 2.1 describes the flow. Section 5 rewritten: the setup command lives in the repo as a skill, templates sit in templates/, the repo is a GitHub template, and the setup swaps out the blueprint's own files (1.3 exception). Update command added to 3.1. Build steps 6.6 and 6.7 clarified; 6.9 added.

**7.10** Version 0.8, 14 December 2026: build steps moved here from CLAUDE.md as a fixed section 6, with no status; progress now lives in PROGRESS.md. Change log moved to section 7.

**7.11** Version 0.7, 14 December 2026: 0.1 now says the blueprint repository is the master copy, matching 5.1 (DECISIONS 2.7).

**7.12** Version 0.6, 14 December 2026: "Extra Context" dissolved and overlaps removed. Setup rules (old 4.1) moved into section 1, since both described how the command behaves; section 4 now holds only the rules built into each project and is renumbered. Old 5.1 merged into 1.1 and 2.1; old 5.2 became 2.2 and part of 3.1; old 5.3 became 2.4; old 5.4 moved into 3.2; the table became section 5. Removed as repeats: old 2.3 (TDD, now in 4.2.1), old 3.3 (versions and numbers, in 4.3), old 4.4.6 (health check, in 3.1), and the run-it-on-purpose wording in old 2.2 (now points to 1.6).

**7.13** Version 0.5, 14 December 2026: section 4 (Guardrails) cut from 46 to 27 paragraphs with no rule dropped. Overlaps merged: plan mode (already in 1.2), ask-before rules (already in the settings), the TDD cycle steps, the test-count and never-weaken rules, the honesty rules, and the two health-check rules. Old 4.3 merged into 4.2; old 4.5 to 4.7 merged into 4.4; SPEC.md is now 4.5. References in 2.3 and 3.3 updated.

**7.14** Version 0.4, 14 December 2026: section 1 renamed from "Role" to "How the setup command behaves"; the old 1.1 (Claude's role) removed because it belongs in CLAUDE.md. Decisions made (old 5.6) and open items (old 5.7) moved to DECISIONS.md; pointer added as 0.2. Change log renumbered, newest first.

**7.15** Version 0.3, 14 December 2026: SPEC.md added as a sixth project file (2.1, 3.1, 4.8, 5.5.1). Open item 5.7.3 closed.

**7.16** Version 0.2, 13 December 2026: Role made an expert software engineer (1.1). TDD defined in full (4.4). Document versioning added (4.6). Numbered paragraphs without bullets (4.7). Spec location added as an open item (5.7.3).

**7.17** Version 0.1, 13 December 2026: first draft.
