# Blueprint: progress (handoff)

**0.1** Version 0.7, 20 December 2026.

**0.2** The handoff note: which build step in [PLAN.md](PLAN.md) section 6 we left off at, so the next session carries on from there. It is rewritten at the end of every session; Git keeps the old versions.

## 1. Where we left off

**1.1** 14 December 2026. Steps 6.1 to 6.5 are done and step 6.6 is mostly done: every template, the docs health check (built test-first, 19 tests), `/setup-project` and `/update-from-blueprint` are built and pushed. A trial on fake project 1 (web app, Windows 11) passed: the full check ran green, and a failing test, a fake secret and a broken document were each caught, then passed after the undo.

**1.2** Not yet tested: typing /setup-project in a fresh Claude Code session (the trial followed its steps by hand); the settings lock blocking a command (this needs a new session); the check running on GitHub; a Mac. The server path was tried on a fresh copy on 14 December 2026 and passed after a fix to the health check's import line.

**1.4** Fixed after the first real try: a new project showed the blueprint's own CLAUDE.md, decisions and progress as its own. They now live in `blueprint/`, which setup removes (DECISIONS 2.19).

**1.5** 20 December 2026: per-screen requirement questions added to the templates (PLAN 4.4.6). Untested in a real app so far; existing apps can pick it up with /update-from-blueprint.

**1.6** 20 December 2026: wording made consistent and plainer across every file (PLAN 7.21, DECISIONS 2.23). No rule or behaviour changed.

**1.3** Next time, continue from step 6.6: try /setup-project for real in a new app, then step 6.7 (fake project 2 from the README alone).
