# A starter kit for non-technical folks to vibe code with good software development practices

**0.1** Version 0.6, 28 December 2026.

**0.2** Status: ready for first use. Tried once on Windows 11 with a web app. Not yet tried on a Mac or with a server app.

## 1. What this is

**1.1** This repository, called the blueprint, helps product managers who do not code build apps with Claude Code. You make a new project from it, type one command, and the project is set up with the same safeguards every time: automatic checks, a settings lock, two reviewer helpers and a small set of project documents.

**1.2** You then describe your app in plain English in `docs/APP-SPEC.md`. Claude Code builds it test-first and explains each step.

## 2. What you need before you start

**2.1** A computer with Windows 10 (version 1809 or later), Windows 11, or macOS 13 or later. So far it has only been tried on Windows 11.

**2.2** A paid Claude plan: Pro, Max, Ultra, Team or Enterprise. The free plan does not include Claude Code.

**2.3** Claude Code. The easiest way to get it is the Claude desktop app, Code tab.

**2.4** Git, the tool that saves versions of your files. On Windows, install "Git for Windows" from git-scm.com. It also signs you in to GitHub, and Claude Code uses its Git Bash shell. On a Mac, open Terminal and type `xcode-select --install`.

**2.5** Node.js version 22 or newer, from nodejs.org. It includes npm, which installs the packages your app needs.

**2.6** A free GitHub account. The first time you push, a browser window asks you to sign in.

**2.7** An internet connection, because the setup downloads packages.

**2.8** You do not need a code editor or the GitHub command-line tool.

## 3. What the setup installs

**3.1** After asking you, the setup installs the tools your project uses: TypeScript (JavaScript with labels that catch mistakes), ESLint (a style checker), Vitest (runs the tests), secretlint (catches passwords and keys before they are saved) and, for web apps, React with Vite.

**3.2** It also adds a check on GitHub that runs after every push. It uses GitHub's free monthly allowance of run time.

**3.3** Optional: GitHub can block merging until the check passes ("branch protection"). This is free for a public repository, but may need a paid GitHub plan for a private one.

**3.4** The settings lock (`.claude/settings.json`) only works when Claude Code starts inside your project's own folder. Tested on 28 December 2026 (Claude Code 2.1.114, Windows): started inside the project folder, it blocked reading `.env`, `cat .env` and `rm -rf` on a folder, each with a "denied by your permission settings" message. A Claude cloud session that started in the folder above the project did not apply it: Claude could read a `.env` file and delete a folder. The lock covers only the commands it lists, not every other way of doing the same thing.

## 4. Quick start

**4.1** On this repository's GitHub page, click "Use this template", then "Create a new repository". Name it after your app. This makes a fresh copy with no link back to the blueprint.

**4.2** Open your new repository in the Claude desktop app's Code tab, or ask Claude Code to clone it for you.

**4.3** Type `/setup-project` and follow the steps. It checks what is installed, shows you its plan, and asks before installing or removing anything.

**4.3.1** Until then, your copy still holds the blueprint's own notes in the `blueprint/` folder. The setup removes them.

**4.4** When it finishes, describe your app in `docs/APP-SPEC.md` with Claude's help, and start building.

## 5. Assumptions

**5.1** Apps are built with JavaScript or TypeScript: React for web apps, Node.js for servers.

**5.2** The person running the setup is a non-technical product manager, so every step is explained in plain English.

## 6. Licence

**6.1** MIT licence: you may use, copy and adapt the blueprint freely. See LICENSE.
