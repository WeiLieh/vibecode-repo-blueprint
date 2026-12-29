# Blueprint: decisions

**0.1** Version 0.19, 29 December 2026. First moved out of PLAN.md version 0.3 (old sections 5.6 and 5.7).

**0.2** This file records open questions about the blueprint and the decisions already made, each with its date. What we build is in [PLAN.md](PLAN.md). A decision that changes the plan also needs a new PLAN.md version. Older entries keep the words used at the time, such as "blueprint repository" or "update command"; PLAN 0.3 gives today's terms.

## 1. Open

**1.1** Closed 14 December 2026. Command name: see 2.16.

**1.2** Closed 29 December 2026: the settings, the lock script, both reviewer helpers and the skills are all found by Claude Code where the templates put them (tests of 28 and 29 December 2026, PROGRESS 1.8). The question was: exact file locations and formats, to be verified against the current Claude Code documentation. The setup command's location was checked on 14 December 2026 (see 2.8); settings and reviewer helper locations are still to check. (Was PLAN 5.7.2.)

**1.3** Tested in part. A first real app was set up on 28 December 2026 (PROGRESS 1.2), and every claim in the one-pager was tested on made-up projects (PROGRESS 1.8). Closes after build step 6.7 in PLAN.md. (Was PLAN 5.7.4.)

**1.4** Closed 14 December 2026. Which copy is the master: see 2.7.

**1.5** Closed 29 December 2026: the command is `/update-from-blueprint`, the name every file and existing project already uses (PLAN 2.2). Raised 14 December 2026.

**1.6** Closed 14 December 2026. Branch protection: see 2.17.

## 2. Decided

**2.1** 13 December 2026. Practices 1 to 5 are templated; CATCH-UP and TIME-LOG are dropped. (Was PLAN 5.6.1.)

**2.2** 13 December 2026. A tiny docs health check is in; the full drift test is out. (Was PLAN 5.6.2.)

**2.3** 13 December 2026. Archive moves are pre-approved. Settings start strict. (Was PLAN 5.6.3.)

**2.4** 13 December 2026. Code is written with TDD (PLAN 4.2), and documents are versioned and numbered without bullets (PLAN 4.3). (Was PLAN 5.6.4.)

**2.5** 14 December 2026. SPEC.md is added as a sixth project file (PLAN 4.4). (Was PLAN 5.6.5 and closed open item 5.7.3.)

**2.6** 14 December 2026. Each file has one job: CLAUDE.md is how we work, PLAN.md is what we build, DECISIONS.md is what is open and what was decided. PLAN.md's "Role" section became "How the setup command behaves".

**2.7** 14 December 2026. The blueprint repository on GitHub (now WeiLieh/vibecode-repo-blueprint, see 2.22 and 2.24) is the master copy of the plan and every template. Each new project gets its own copy at setup. (Closed open item 1.4.)

**2.8** 14 December 2026. The setup command lives inside the blueprint repository as a Claude Code skill (`.claude/skills/setup-project/SKILL.md`), not on anyone's computer, so a new project has it the moment it is created. Skills are the format the Claude Code documentation recommends for new commands.

**2.9** 14 December 2026. Templates sit in a separate `templates/` folder. The setup swaps the blueprint's own working files for the project's, so the two never clash.

**2.10** 14 December 2026. The blueprint repository becomes a GitHub template repository, so each new project starts as a fresh repository with no link back to the blueprint.

**2.11** 14 December 2026. SPEC.md is renamed APP-SPEC.md, so it is clear the spec describes the app being built. LEARNING-LOG.md is dropped, leaving five docs files in each project (PLAN 3.1).

**2.12** 14 December 2026. The blueprint repository stays private for now. Making it public when sharing is a later setting, not a blocker. (Superseded by 2.22.)

**2.13** 14 December 2026. The audience is fixed: non-technical product managers. The setup does not ask about experience, and nothing depends on a personal style file.

**2.14** 14 December 2026. The README lists every prerequisite and assumption, the setup checks the prerequisites first, and fake project 2 is set up from the README alone (PLAN 1.9, 5.7, 6.7).

**2.15** 14 December 2026. The blueprint carries an MIT licence, which lets anyone use and adapt it.

**2.16** 14 December 2026. Build choices: the command is `/setup-project`; templates use TypeScript; the setup asks "web app or server?" and web apps start from React with Vite; secrets are scanned with secretlint; the blueprint gets its own small package setup so the docs health check can test the blueprint's own docs (packages installed only after the owner agrees).

**2.17** 14 December 2026. The blueprint repository is written on the assumption that it will be public. The README tells people that branch protection may need their app's repository to be public or on a paid GitHub plan.

**2.18** 14 December 2026. Lighter workflow for apps: work may go straight to the main branch, as long as `npm run check` passes before every push. Pull requests and branch protection are optional, for when others join.

**2.19** 14 December 2026. Blueprint-only files live in `blueprint/`, and the top-level CLAUDE.md is a neutral placeholder, so a fresh copy never shows the blueprint's goal, decisions or progress as the project's. Chosen over neutral placeholders for every file, a separate branch, or two repositories.

**2.20** 14 December 2026. Checked against a best-practice checklist (lock on the door, sign on the door). The checklist says deny deleting files; the blueprint takes a middle way: deleting whole folders, `git clean` and `git reset --hard` are denied because they cannot be undone, while deleting a single file stays under ask, so Claude can still tidy up with approval. Reading `.env` is also denied through terminal commands, `.claude/settings.local.json` is kept out of Git, and every lock gets a sign in CLAUDE.md that says why (PLAN 4.1.2, 4.1.3).

**2.21** 20 December 2026. Every app's spec is built screen by screen: building a real app showed that the first requirements were too thin, and that asking Claude to list every requirement question for every screen made them robust and caught logic gaps. The questions live in a template skill (`screen-questions`) rather than a sixth docs file, so the five docs files keep one job each, and Claude can use the skill on its own when writing the spec (PLAN 4.4.6).

**2.22** 20 December 2026. The blueprint is shared publicly with colleagues as WeiLieh/vibecode-repo-template, a fresh copy made with "Use this template" so its history starts clean. The setup's safety check, the top-level CLAUDE.md and the update command use the new name. (Supersedes 2.12.)

**2.23** 20 December 2026. One set of terms across every file (PLAN 0.3). "Blueprint" stays the name of the whole repository, rather than "template", because the `blueprint/` folder, `/update-from-blueprint`, `{{BLUEPRINT_VERSION}}` and the "Made from project blueprint vX.Y" line in existing projects all depend on it; renaming would break updates for projects already made. "Templates" means only the files in `templates/`, and "template" otherwise only GitHub's feature. The person is "the owner" in instructions, "you" in the README and "I" in a project's CLAUDE.md.

**2.24** 20 December 2026. The repository is renamed WeiLieh/vibecode-repo-blueprint, so its name matches the word used in every file (2.23). The safety check in `/setup-project` and the top-level CLAUDE.md recognise both the new and the old name, so a copy cloned before the rename is still protected. `/update-from-blueprint` uses the new address; GitHub forwards the old one.

**2.25** 28 December 2026. Cloud threads of a Claude Project stay in use without a hard settings lock. Claude Code ignores a repository's permission rules there. Two other ways were considered and not chosen: writing the rules onto the cloud computer with a setup script (not promised by the documentation, and untested), and building apps in ordinary cloud sessions outside a Project (documented, untested). Instead: written rules in CLAUDE.md, no real keys in cloud threads, and GitHub branch protection (PLAN 4.1.4).

**2.26** 29 December 2026, accepted when the owner merged pull request 7. The settings lock gains a script as well as its rules (PLAN 4.1.5). Longer lists of rules were considered and not chosen, because each rule matches one way of writing a command. The script blocks throwing away unsaved edits (`git restore`, `git checkout -- file`) and suggests `git stash`, which keeps a copy.

**2.27** 29 December 2026, accepted when the owner merged pull request 7. Notes about decisions and problems are saved without a separate approval (PLAN 4.3.6). Asking first lost them when the owner left before answering. The requirements in APP-SPEC.md still need approval.
