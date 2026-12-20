# A starter kit for non-technical folks to vibe code with good software development practices

**0.1** Version 0.3, 14 December 2026.

**0.2** Status: ready for first use. Tried once on Windows 11 with a web app; not yet tried on a Mac or with a server app.

## 1. What this is

**1.1** A starter kit for building apps with Claude Code, written for product managers who do not code. You make a new repository from this blueprint, type one command, and your project is set up with the same safeguards every time: automatic checks, a settings lock, two reviewer helpers and a small set of project documents.

**1.2** You then describe your app in plain English in `docs/APP-SPEC.md`, and Claude Code builds it test-first, explaining each step as it goes.

## 2. What you need before you start

**2.1** A computer running Windows 10 (version 1809 or later) or Windows 11, or a Mac on macOS 13 or later. So far it has only been tried on Windows 11.

**2.2** A paid Claude plan: Pro, Max, Ultra, Team or Enterprise. The free plan does not include Claude Code.

**2.3** Claude Code. The easiest way is the Claude desktop app, Code tab.

**2.4** Git, the tool that saves versions of your files. On Windows, install "Git for Windows" from git-scm.com: it also handles signing in to GitHub, and Claude Code uses its Git Bash shell. On a Mac, open Terminal and type `xcode-select --install`.

**2.5** Node.js version 22 or newer, from nodejs.org. It comes with npm, which installs the packages your app needs.

**2.6** A free GitHub account, signed in on your computer. The first time you push, a browser window asks you to sign in.

**2.7** An internet connection, because the setup downloads packages.

**2.8** You do not need a code editor or the GitHub command-line tool.

## 3. What the setup installs for you

**3.1** After asking you first, the setup installs the tools your project uses: TypeScript (JavaScript with labels that catch mistakes), ESLint (a style checker), Vitest (runs the tests), secretlint (catches passwords and keys before they are saved) and, for web apps, React with Vite.

**3.2** It also adds an automatic check on GitHub that runs after every push. It uses GitHub's free monthly allowance of run time.

**3.3** Optional: GitHub can block merging until the check passes ("branch protection"). For a private repository this may need a paid GitHub plan; for a public one it is free.

## 4. Quick start

**4.1** On this repository's GitHub page, click "Use this template", then "Create a new repository". Give it your app's name. This makes a fresh copy with no link back to the blueprint.

**4.2** Clone your new repository to your computer: in the Claude desktop app, open the Code tab and choose your new repository's folder, or ask Claude Code to clone it for you.

**4.3** Type `/setup-project` and follow the steps. It checks what is installed, shows you its plan, and asks before installing or removing anything.

**4.3.1** Until then, the copy still holds the blueprint's own notes in the `blueprint/` folder; setup removes them.

**4.4** When it finishes, describe your app in `docs/APP-SPEC.md` with Claude's help, and start building.

## 5. Assumptions

**5.1** Apps are built with JavaScript or TypeScript, using React for web apps or Node.js for servers.

**5.2** The person running the setup is a non-technical product manager, so every step is explained in plain English.

## 6. Licence

**6.1** MIT licence: you may use, copy and adapt this blueprint freely. See LICENSE.
