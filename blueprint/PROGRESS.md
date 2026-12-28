# Blueprint: progress (handoff)

**0.1** Version 0.8, 28 December 2026.

**0.2** The handoff note: which build step in [PLAN.md](PLAN.md) section 6 we left off at, so the next session carries on from there. It is rewritten at the end of every session; Git keeps the old versions.

## 1. Where we left off

**1.1** 14 December 2026. Steps 6.1 to 6.5 are done and step 6.6 is mostly done: every template, the docs health check (built test-first, 19 tests), `/setup-project` and `/update-from-blueprint` are built and pushed. A trial on fake project 1 (web app, Windows 11) passed: the full check ran green, and a failing test, a fake secret and a broken document were each caught, then passed after the undo.

**1.2** Not yet tested: the settings lock blocking a command when Claude Code starts inside the project folder; a Mac. On 28 December 2026 a first real app (test-app-using-blueprint, a DJ set builder) was set up with /setup-project in a cloud session, and its check passed on GitHub. In a new cloud session there, the lock did not work: the Read tool and `cat` both showed a made-up `.env`, and `rm -rf` deleted a folder, with no block message. The deny rules were in `.claude/settings.json`. Likely cause, not proven: the session started in the folder above the project, and Claude Code reads project settings from the folder it starts in. Next: repeat the test with Claude Code opened directly in the project folder (see README 3.4). The server path was tried on a fresh copy on 14 December 2026 and passed after a fix to the health check's import line.

**1.4** Fixed after the first real try: a new project showed the blueprint's own CLAUDE.md, decisions and progress as its own. They now live in `blueprint/`, which setup removes (DECISIONS 2.19).

**1.5** 20 December 2026: per-screen requirement questions added to the templates (PLAN 4.4.6). Untested in a real app so far; existing apps can pick it up with /update-from-blueprint.

**1.6** 20 December 2026: wording made consistent and plainer across every file (PLAN 7.21, DECISIONS 2.23). No rule or behaviour changed.

**1.7** 28 December 2026: setup step 7.3 fixed. The suggested fake key (`ghp_` plus 36 random characters) is not caught by the secret scan, because it ignores GitHub tokens whose built-in checksum is wrong. 7.3 now makes a fake token with a correct checksum, checked 5 times against secretlint 15.5: caught every time. The separate rules package for secretlint is dropped from 5.1, because secretlint 14 and later include it.

**1.3** Next time, continue from step 6.6: try /setup-project for real in a new app, then step 6.7 (fake project 2 from the README alone).
