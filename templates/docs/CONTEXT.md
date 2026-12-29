# CONTEXT: {{APP_NAME}}

**0.1** Version 0.1, {{DATE}}.

**0.2** This file says how the app is built and why: the technology choices and the reason for each. What the app does goes in APP-SPEC.md.

## 1. Stack

**1.1** Language: TypeScript (JavaScript with labels that catch mistakes early).

**1.2** App type: {{STACK}}.

**1.3** Checks: ESLint (style), TypeScript (types), Vitest (tests), secretlint (secrets). `npm run check` runs them all, plus the build. Node.js 22.18 or newer.

## 2. Services and hosting

**2.1** (Outside services the app uses, such as a weather data service, and where the app will run. Keys for services live only in a local `.env` file, which is never committed.)

## 3. Choices and reasons

**3.1** {{DATE}}: project set up from project blueprint v{{BLUEPRINT_VERSION}}.
