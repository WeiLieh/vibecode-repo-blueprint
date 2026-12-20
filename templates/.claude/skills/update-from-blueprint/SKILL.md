---
name: update-from-blueprint
description: Compare this project with the latest project blueprint and offer its improvements, changing nothing until approved.
disable-model-invocation: true
---

# Update from blueprint

**0.1** Version 1.0, {{DATE}}. Made from project blueprint v{{BLUEPRINT_VERSION}}.

**0.2** The person running this is a non-technical product manager. Explain in plain English, one step at a time. Change nothing until the person approves.

**0.3** Find this project's blueprint version in the first lines of `CLAUDE.md` ("Made from project blueprint vX.Y").

**0.4** Ask before downloading. Then get the latest blueprint into a temporary folder outside this project: `git clone --depth 1 https://github.com/WeiLieh/vibecode-repo-template`. Read its version from `blueprint/PLAN.md`. If the versions match, say so and stop.

**0.5** Compare each file in the blueprint's `templates/` with the same file here, section by section, and read the blueprint's change log (`blueprint/PLAN.md` section 7) for what changed and why.

**0.6** Show each difference in plain English: what changes, why, and what it means for this project. Never touch the person's own content, such as requirements in APP-SPEC.md, entries in the logs, or the app's code.

**0.7** Apply only the changes the person approves, update the "Made from project blueprint" lines to the new version, raise each changed document's version, run `npm run check`, and list what changed. Ask before committing. Then delete the temporary folder.
