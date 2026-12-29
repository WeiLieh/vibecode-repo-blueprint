---
name: screen-questions
description: Walk every screen in the app's screen flow through a full list of requirement questions, so docs/APP-SPEC.md has no gaps. Use when writing or changing APP-SPEC.md, when a screen is added or changed, or when asked to check the requirements for gaps.
---

# Screen questions

**0.1** Version 1.1, {{DATE}}. Made from project blueprint v{{BLUEPRINT_VERSION}}.

**0.2** Why this exists: a spec written as a short list of features leaves gaps that only show up once code is written, such as what a screen shows before there is any data, or what happens when a save fails. Asking the same full set of questions for every screen catches those gaps while they are still cheap to fix: a sentence in the spec instead of a rewrite of the code.

**0.3** The owner is a non-technical product manager. Ask in plain English, a few questions at a time, and suggest a sensible answer for each one, so they can simply say yes or change it.

## 1. Steps

**1.1** Read docs/APP-SPEC.md. If section 5 (Screen flow) is empty, draft the flow from the goal and users first: every screen, in the order a user meets them, each with a short ID (S1, S2 and so on) and what takes the user from one screen to the next. Agree the flow before any screen questions.

**1.2** Take one screen at a time, in flow order. Go through every group in section 2. Skip a question only when the spec already answers it. Write "not needed" for a question that does not apply, so it is clear it was asked rather than missed.

**1.2.1** Together with the new requirements, before asking for approval, show the owner a table with one row for each of the 12 groups, 2.1 to 2.12, in order: the group, and its requirement numbers, open question numbers or "not needed". A group with an empty row has been missed: ask it now. Do this for every screen, even when the owner asks for several screens at once.

**1.3** Turn each answer into one or more requirements under that screen in APP-SPEC.md section 6: each one observable, one idea, with a permanent number, for example "6.2.4 S2: when the list is empty, the screen says 'No drinks logged today' and shows the Add button". Show the new requirements and get the owner's approval first, then save them straight away, before asking about the next screen, raise the version and add a dated change note. If the approval comes with another request, save first.

**1.4** Put every question the owner cannot answer yet in APP-SPEC.md section 8 (Open questions), naming the screen, for example "S3: what happens to today's total after midnight?".

**1.5** After the last screen, do the whole-app pass in section 3, and show the owner the result of each point, 3.1 to 3.4, naming any requirements that conflict. Do this even for an app with one screen. The screen questions are not finished until the owner has seen it.

**1.5.1** If the answers no longer fit the goal, the users or what is out of scope, do not reword those sections. Say what no longer fits, and ask. If the owner does not answer, save the question in section 8.

**1.6** End with a short table: screen, number of requirements, open questions left. A screen is done when every group in section 2 has an answer, a requirement, "not needed" or an open question.

**1.7** Run this again for any screen that is added or changed, and for every screen it affects.

**1.8** An app with no screens, such as a server, uses the same questions for each request or command it accepts, in place of each screen.

## 2. Questions for every screen

**2.1** Purpose: what is this screen for, and who uses it? What is the one thing a user must be able to do here?

**2.2** Getting here: every route into the screen (from which screens, a link, a notification, reopening the app). What must be true first, such as being signed in or having some data? What happens if it is not?

**2.3** What it shows: every piece of information, where it comes from, its order, and its format (dates, times, time zone, numbers, units, currency). What happens with very long text or a very large number?

**2.4** States: what the screen looks like the very first time, with no data; while loading; with one item; with very many items; when something failed; when offline; when the user is not allowed to see it.

**2.5** Inputs: for each field, is it required? What type and limits (length, smallest and largest value)? What is the default? When is it checked, and what does the message say when it is wrong?

**2.6** Actions: for each button or gesture, what exactly happens? What is saved, and when? Is it disabled at any time? What if it is tapped twice? Does it need a confirmation? Can it be undone?

**2.7** Data rules: every calculation and business rule on this screen. What happens to existing data when something is added, edited or deleted? Duplicates? Rules tied to time, such as midnight, a new week, or a change of time zone?

**2.8** Errors and edge cases: the network drops in the middle of a save; the same thing is entered twice; things happen out of order; the app is open on two devices or tabs; the user leaves halfway with unsaved changes.

**2.9** Feedback: how the user knows an action worked or failed (a message, a change on screen, a sound or vibration). How long does a message stay?

**2.10** Leaving: where each action leads; what Back and Cancel do; what is kept or lost on the way out.

**2.11** Privacy and permissions: what personal data is shown, and who can see it. Which device permissions are asked for (camera, location, notifications), when, and what happens if the user says no?

**2.12** Access and devices: small and large screens, turning the device, keyboard only, screen readers, larger text sizes.

## 3. Whole-app pass

**3.1** Every screen has a way in and a way out; no dead ends, and no screen that cannot be reached.

**3.2** Data saved on one screen and shown on another: both screens agree on its format, its rules and when it updates.

**3.3** No two requirements contradict each other, and the same thing has the same name on every screen.

**3.4** Every requirement still fits the goal, the users and the constraints in sections 1 to 3, and nothing listed as out of scope has crept in.
