---
name: update-from-blueprint
description: Compare this project with the latest blueprint and offer its improvements, changing nothing until approved.
disable-model-invocation: true
---

# Update from blueprint

**0.1** Version 1.1, {{DATE}}. Made from project blueprint v{{BLUEPRINT_VERSION}}.

**0.2** The owner running this is a non-technical product manager. Explain in plain English, one step at a time. Change nothing until the owner approves.

**0.3** Find this project's blueprint version in the first lines of `CLAUDE.md` ("Made from project blueprint vX.Y").

**0.4** Ask before downloading. Then copy the latest blueprint into a new temporary folder outside this project: `git clone --depth 1 https://github.com/WeiLieh/vibecode-repo-blueprint`. Read its version from `blueprint/PLAN.md`. If the versions match, say so and stop.

**0.5** Run the comparison that came with the download, from this project's folder: `node <temporary folder>/templates/.claude/skills/update-from-blueprint/compare.mjs <temporary folder>`. It prints a numbered list of every file that is new or changed, starter settings included. Compare each file on the list with the one here, section by section. Read the blueprint's change log (`blueprint/PLAN.md` section 7) for what changed and why.

**0.6** Explain every number on the list, in order, and say how many there are. If a file needs no change here, say so and why; never leave one out. Show each difference in plain English: what changes, why, and what it means for this project. Never touch the owner's own content, such as requirements in APP-SPEC.md, entries in the logs, or the app's code.

**0.7** Apply only the changes the owner approves, update the version in every file that `git grep -l "Made from project blueprint v"` lists, raise each changed document's version, and list what changed.

**0.8** Finish with these three steps, every time. First, run `npm run check` after the last edit, and fix any failure with the owner. Second, show `git status` and ask: "Shall I save this update in Git?" The update is not finished until the owner has answered. After a yes, commit with the message "Update from blueprint vX.Y". Third, tell the owner where the temporary folder is. It is harmless and can stay; the settings lock stops Claude deleting whole folders.
