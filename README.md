# A starter kit for non-technical folks to vibe code spec-first, using automatic tests and built-in safety checks

**0.1** Version 0.9, 29 December 2026.

**0.2** Status: ready for first use. Tried on Windows 11 and in Claude's cloud (Linux) with a web app. A server app has been set up and checked, but not yet built further. Not yet tried on a Mac or on Windows 10.

## 1. What this is

**1.1** This repository, called the blueprint, helps product managers who do not code build apps with Claude Code. You make a new project from it, type one command, and the project is set up with the same safeguards every time: automatic checks, a settings lock, two reviewer helpers and a small set of project documents.

**1.2** You then describe your app in plain English in `docs/APP-SPEC.md`. Claude Code builds it test-first and explains each step.

## 2. What you need before you start

**2.1** A computer with Windows 10 (version 1809 or later), Windows 11, or macOS 13 or later. So far it has only been tried on Windows 11, and in Claude's cloud.

**2.2** A paid Claude plan: Pro, Max, Ultra, Team or Enterprise. The free plan does not include Claude Code.

**2.3** Claude Code. The easiest way to get it is the Claude desktop app, Code tab.

**2.4** Git, the tool that saves versions of your files. On Windows, install "Git for Windows" from git-scm.com. It also signs you in to GitHub, and Claude Code uses its Git Bash shell. On a Mac, open Terminal and type `xcode-select --install`.

**2.5** Node.js 22.18 or newer, from nodejs.org. Choose the version marked LTS (long-term support). Early versions of 22 do not work. It includes npm, which installs the packages your app needs.

**2.6** A free GitHub account. The first time you push, a browser window asks you to sign in.

**2.7** An internet connection, because the setup downloads packages.

**2.8** You do not need a code editor or the GitHub command-line tool.

## 3. What the setup installs

**3.1** After asking you, the setup installs the tools your project uses: TypeScript (JavaScript with labels that catch mistakes), ESLint (a style checker), Vitest (runs the tests), secretlint (looks for passwords and keys) and, for web apps, React with Vite.

**3.1.1** The password and key scan recognises well-known formats, such as a GitHub token, and values written next to a word such as "password" or "API key". It can miss a secret written any other way, so never type a real one into a project file.

**3.2** It also adds a check on GitHub that runs after every push. It uses GitHub's free monthly allowance of run time.

**3.3** Recommended if you work in cloud threads: GitHub branch protection. It makes GitHub itself refuse to delete your `main` branch or overwrite its history, even if Claude makes a mistake. It is free for a public repository; a private one needs a paid GitHub plan. Not yet tried with the blueprint.

**3.3.1** On your project's GitHub page, click Settings, then Rulesets in the left sidebar (click Rulesets again if a sub-menu opens). Click "New ruleset", then "New branch ruleset".

**3.3.2** Type a name, such as `Protect main`. Change "Disabled" to "Active".

**3.3.3** Under "Target branches", click "Add a target" and choose the default branch.

**3.3.4** Under "Branch protections", make sure "Restrict deletions" and "Block force pushes" are ticked. Leave the rest as they are, then click "Create". Pushing straight to `main` still works. Later, once others join, you can also require a pull request and a passing check before merging.

**3.4** The settings lock (`.claude/settings.json`) and the script `.claude/hooks/lock.mjs` block or ask about risky actions. Whether it works depends on where you use Claude Code.

**3.4.1** On your computer, with Claude Code started inside your project's own folder: the lock works. On 28 December 2026 testing found gaps in it, such as `grep -r` showing the passwords in `.env`, so on 29 December 2026 the script was added. It then blocked every risky action tried, including the ones that got through before: 16 on Linux and 10 on Windows 11, each with Claude Code 2.1.114 and 2.1.358. To check it yourself, ask Claude to test the settings lock.

**3.4.2** In a cloud thread of a Claude Project: the lock does not work. Claude Code [ignores a repository's permission rules there](https://code.claude.com/docs/en/claude-projects#what-threads-pick-up-from-your-repositories). In our test on 28 December 2026, Claude could read a made-up `.env` file and delete a folder. Only the written rules in CLAUDE.md protect you, and they rely on Claude following them.

**3.4.3** In an ordinary cloud session, outside a Project, with one repository: Claude Code's documentation says the "block" and "ask" rules [do apply](https://code.claude.com/docs/en/cloud-environments#what-carries-over-from-your-setup). We have not tested this.

**3.4.4** Even where the lock works, it is a safety net and not a wall. It knows many ways of deleting work or showing a password, but not all: for example, it cannot see what a script file does when Claude runs it, or stop a command from overwriting a file. Save your work in Git often, and keep real passwords out of the project folder where you can.

**3.5** Because of 3.4.2, in cloud threads: never put real keys in a `.env` file, a chat message or the cloud environment's variables, because Claude can read all three. Use made-up values while building. If a cloud thread must call a real service, ask Claude about a "network secret", which keeps the key outside the cloud computer. Ask Claude to push finished work often, because unpushed work has no backup.

## 4. Quick start

**4.1** On this repository's GitHub page, click "Use this template", then "Create a new repository". Name it after your app and choose **Private**: GitHub's form starts on Public, which lets anyone read your app's code. This makes a fresh copy with no link back to the blueprint.

**4.2** Open your new repository in the Claude desktop app's Code tab, or ask Claude Code to clone it for you.

**4.3** Type `/setup-project` and follow the steps. It checks what is installed, shows you its plan, and asks before installing or removing anything. Expect some Allow prompts from Claude Code along the way.

**4.3.1** Until then, your copy still holds the blueprint's own notes in the `blueprint/` folder. The setup removes them.

**4.4** When it finishes, describe your app in `docs/APP-SPEC.md` with Claude's help, and start building.

**4.5** To bring a project you already set up to the latest version, open it in Claude Code and type `/update-from-blueprint`. It explains each difference and changes nothing until you approve. If your project was set up before version 0.25 (its `CLAUDE.md` says which), its update command is an older one that can leave a changed file out, so ask Claude to list every file that differs.

## 5. Assumptions

**5.1** Apps are built with JavaScript or TypeScript: React for web apps, Node.js for servers.

**5.2** The person running the setup is a non-technical product manager, so every step is explained in plain English.

## 6. Licence

**6.1** MIT licence: you may use, copy and adapt the blueprint freely. See LICENSE.
