# Blueprint: progress (handoff)

**0.1** Version 0.12, 29 December 2026.

**0.2** The handoff note: which build step in [PLAN.md](PLAN.md) section 6 we left off at, so the next session carries on from there. It is rewritten at the end of every session; Git keeps the old versions.

## 1. Where we left off

**1.1** 14 December 2026. Steps 6.1 to 6.5 are done and step 6.6 is mostly done: every template, the docs health check (built test-first, 19 tests), `/setup-project` and `/update-from-blueprint` are built and pushed. A trial on fake project 1 (web app, Windows 11) passed: the full check ran green, and a failing test, a fake secret and a broken document were each caught, then passed after the undo.

**1.2** Not yet tested: a Mac. On 28 December 2026 a first real app (test-app-using-blueprint, a DJ set builder) was set up with /setup-project in a cloud session, and its check passed on GitHub. Settings lock: in a new cloud session there, a thread of a Claude Project, the lock did not work (the Read tool and `cat` showed a made-up `.env`, and `rm -rf` deleted a folder). The same day, with Claude Code 2.1.114 started inside a copy of the project folder on Windows, all three were blocked by the project's `.claude/settings.json` ("File is in a directory that is denied by your permission settings"; "Permission to use Bash with command ... has been denied"). With plain prompts Claude refused first because of the CLAUDE.md rules, so there are two layers. Only these three commands were tested. The cause in the cloud is Claude Code's design: threads of a Claude Project ignore a repository's permission rules, whichever folder they start in (README 3.4, DECISIONS 2.25). Untested: the lock in an ordinary cloud session, and the GitHub branch protection steps in README 3.3. The server path was tried on a fresh copy on 14 December 2026 and passed after a fix to the health check's import line.

**1.4** Fixed after the first real try: a new project showed the blueprint's own CLAUDE.md, decisions and progress as its own. They now live in `blueprint/`, which setup removes (DECISIONS 2.19).

**1.5** 20 December 2026: per-screen requirement questions added to the templates (PLAN 4.4.6). Untested in a real app so far; existing apps can pick it up with /update-from-blueprint.

**1.6** 20 December 2026: wording made consistent and plainer across every file (PLAN 7.21, DECISIONS 2.23). No rule or behaviour changed.

**1.7** 28 December 2026: setup step 7.3 fixed. The suggested fake key (`ghp_` plus 36 random characters) is not caught by the secret scan, because it ignores GitHub tokens whose built-in checksum is wrong. 7.3 now makes a fake token with a correct checksum, checked 5 times against secretlint 15.5: caught every time. The separate rules package for secretlint is dropped from 5.1, because secretlint 14 and later include it.

**1.8** 29 December 2026: every claim in the one-pager was tested against version 0.24, and the failures were fixed in version 0.25 (PLAN 7.25). Run again on Linux: the settings lock inside Claude Code 2.1.114 and 2.1.358 with scripted commands, the secret scan, both kinds of project twice in a row, each safeguard broken and undone, and Node.js 22.18.0. On Windows 11: the check passed, and the lock blocked 10 of 10 risky actions in each of 4 runs (one of them in auto mode, on 2.1.358 only). With Claude Code 2.1.114: a decision, its reason and a fault were saved and passed on to the next session in 3 of 3 runs; the update command explained every changed file and offered to save, in 1 of 1; the screen questions covered all 12 groups, in 2 of 2. Building one test at a time: yes in 1 of 2 runs, partly in the other. Not yet run: `/setup-project` typed for real since the script was added, the break of the GitHub check (8.3), and saving an unanswered question about the goal (screen questions 1.5.1).

**1.9** 29 December 2026: version 0.25 was merged into `main` (pull request 7). Version 0.26 then brought the descriptions up to date (PLAN 7.26).

**1.3** Next time, continue from step 6.6: type /setup-project for real in a new app, which has not been done since its script was added, then step 6.7 (fake project 2 from the README alone).
