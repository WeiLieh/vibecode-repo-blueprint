# APP-SPEC: {{APP_NAME}}

**0.1** Version 0.1, {{DATE}}. Draft: fill this in with Claude before any code is written. Change notes are in section 9.

**0.2** This file says what the app does, in plain English. How it is built goes in CONTEXT.md.

## 1. Goal

**1.1** (One or two sentences: what problem does the app solve, and for whom?)

## 2. Users

**2.1** (Who uses the app, and what do they want from it?)

## 3. Constraints

**3.1** (Limits the app must respect, such as budget, devices, languages or privacy.)

## 4. Out of scope

**4.1** (What the app will not do in this version.)

## 5. Screen flow

**5.1** (Every screen, in the order a user meets them, each with a short ID and what takes the user to the next one. For example: "S1 Sign in. On success, S2 Home. S2 Home: the Add button opens S3 Add drink.")

## 6. Requirements

**6.1** (Requirements are grouped by screen, in flow order, then a last group for rules that apply across all screens. Each requirement is one thing a user can observe, such as "S2: a user can save a city as a favourite". One idea each, with a permanent number. Each test names the requirement it checks.)

**6.2** (Before this spec is agreed, every screen in section 5 goes through the screen questions in [the screen-questions skill](../.claude/skills/screen-questions/SKILL.md): states, inputs, actions, data rules, errors, navigation and more. Each answer becomes a requirement here, saved as soon as it is approved; each unanswered question goes in section 8. If this file grows past its size limit, a screen's requirements move to their own file in docs/screens/.)

## 7. Definition of done

**7.1** (How we know this version is finished, such as "every requirement has a passing test, every screen has been through the screen questions, and the check is green".)

## 8. Open questions

**8.1** (Anything still to decide, naming the screen it belongs to.)

## 9. Change notes

**9.1** {{DATE}}: first draft.
