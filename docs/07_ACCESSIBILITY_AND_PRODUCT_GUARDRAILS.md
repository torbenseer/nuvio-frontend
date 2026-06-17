# Accessibility And Product Guardrails

This document keeps Slice 1 aligned with Nuvio's ADHD-friendly product constraints and baseline accessibility.

## Product Guardrails

Slice 1 must preserve these constraints:

- Today shows at most three actions.
- No overloaded dashboards.
- No backlog list.
- Energy modes are B4, not V1.
- Unsure and Skip are legitimate paths.
- Snooze is B4 when the backend supports it.
- Feedback is non-shaming.
- V1 defaults to German UI and German learning copy. Settings and persisted preferences are B4.
- No streaks.
- No streak freezes.
- No XP.
- No badges.
- No achievements.
- No leaderboards.
- No reward levels.
- No daily pressure or catch-up flows.
- No AI teacher.
- No hints/chat.
- No simulations.
- No payments.
- No custom task creation.
- No broad path browser.
- No admin or CMS.

## Today Guardrails

Today should answer one question: what should I do next?

Do:

- Show zero to three recommended actions.
- Show estimated minutes.
- Show compact progress summary only.
- Show review due status as normal learning work.
- Let Unsure and Skip look like valid controls, not secondary failure exits.

Do not:

- Show all due reviews.
- Show all paths.
- Show charts or analytics.
- Show gamified counters.
- Show XP, badges, achievements, streaks, ranks, leagues, reward levels, or collectible progress.
- Show backlog numbers as debt, warning, or urgency.
- Show Today Action reasons in V1.
- Show Energy Mode controls in V1.
- Use missed reviews as shame copy.

## Motivation Without Pressure

Nuvio distinguishes four product patterns:

- Motivating competence feedback: shows what the learner can do now, what is due for review, and what changed after an attempt.
- Controlling gamification: adds XP, badges, streaks, ranks, reward levels, or collections that learners must maintain, protect, or compare.
- Helpful structure: caps choices, orders reviews before new learning, keeps tasks small, and returns the learner to Today.
- Pressure mechanics: creates debt, loss, daily obligation, repair work, scarcity, or social comparison.

Rules:

- Use competence and review status for motivation.
- Do not soften a forbidden mechanic with friendlier language; remove the mechanic.
- Treat breaks and returns as normal.
- Treat Review as learning work, not punishment.
- Treat Unsure and Skip as useful signals. Treat Snooze this way when B4 adds it.

## Playful Without Pressure

Nuvio may feel playful through learning interaction, visible competence, and calm state changes.

Allowed in V1:

- Node states: `unknown`, `practiced`, `review_due`, `retained`.
- Visual state changes after real TaskAttempt, Review answer, or MasteryState transition.
- Gentle animation for orientation and state only.
- Recovery after pauses through normal Review-first Today ordering.

Allowed in B4:

- Completion States after actual learning work.
- Mastery Moments after successful Review or retained transition.

Later:

- Skill-Map as a secondary or compact view, not the main surface.
- Optional challenge choices such as similar task, slightly harder, or short review.

Forbidden:

- XP, badges, achievements, streaks, streak freezes, comeback streaks, leaderboards, ranks, reward levels.
- Skill-Map stars, level numbers, badge slots, collectible slots, or reward locks.
- Daily pressure, loss logic, countdown pressure, artificial scarcity, lootbox or slot-machine feeling.
- Confetti after every task.
- Reward for merely opening the app.

Allowed progress patterns:

- `unknown`, `practiced`, `review_due`, and `retained` states.
- Compact Progress Summary.
- B4 calm completion states.
- "Nuvio will bring this back later" for review-created states.
- Review due summary as available work.
- B4 path progress derived from LearningNodes and MasteryStates, without percent complete.
- B4 Completion and Mastery Moment states based on real learning evidence.
- Later compact Skill-Map nodes that show competence state only.

Forbidden progress patterns:

- XP, points, coins, badges, achievements, trophies, collections.
- Streaks, streak freezes, streak repair, daily activity chains.
- Leaderboards, ranks, leagues, competitive tiers.
- Reward level ladders.
- Daily goals that imply loss or failure when missed.
- Confetti or repeated celebration loops after each task.
- Backlog debt, overdue warnings, or "remaining reviews" pressure displays.
- Countdown timers used as pressure.
- Lootbox-like reveals or artificial scarcity.

## Language Guidelines

Use specific, varied, product-near copy. Friendly does not mean loud: system states should be calm, actions should be direct, and learning feedback should describe what happens next with a constructive tone.

Preferred:

- "Heute"
- "Such dir einen Einstieg aus. Einer reicht."
- "Schön, dass du wieder da bist. Wir machen hier weiter."
- "Wir machen einfach hier weiter."
- "Lineare Gleichungen üben"
- "Review zu linearen Gleichungen"
- "Nach Abstand erneut abrufen"
- "Not sure yet"
- "Skip for now"
- "Snooze review" in B4 only
- "Nuvio will bring this back later"
- "This is ready to review"
- "Noch nicht ganz."
- "Das ist ein guter Punkt für die nächste Wiederholung."
- "Unsicher markiert. Gute Entscheidung, das später noch einmal zu sehen."
- "Übersprungen. Du kannst die Stelle später wieder aufnehmen."
- "Das sitzt für jetzt."
- "Try the next step"
- "Review this before the next new task"
- "Nothing open right now. You can come back later."
- "Welcome back. Pick one entry point."
- "Schritt abgeschlossen"
- "Lineare Gleichungen: geübt"
- "Review geplant"
- "Nach der Pause wieder abgerufen"
- "Behalten"
- "Nächster Schritt verfügbar"
- "Nuvio will bring the rest back gradually."

Avoid:

- "Failed"
- "Wrong again"
- "You lost progress"
- "You broke your streak"
- "You are behind"
- "Catch up now"
- "Save your streak"
- "Only 6 reviews left"
- "Complete today's goal to avoid falling behind"
- "Du bist im Rückstand"
- "Hole deine verpassten Reviews nach"
- "Rette deine Serie"
- "Nur noch heute"
- "Verliere deinen Fortschritt nicht"
- "8 Reviews überfällig"
- "Du hast dein Tagesziel verpasst"
- "+50 XP"
- "Badge earned"
- "Level unlocked"
- "Back in the race"

Backend feedback may contain result text. The frontend should render it warmly and avoid adding punitive framing.

Copy acceptance:

- Correct feedback may acknowledge competence without adding rewards.
- Incorrect feedback should identify next learning work without using "failed".
- Unsure and Skip feedback should confirm that the signal was useful.
- Snooze feedback should confirm timing, not imply avoided loss.
- Returned-after-break states should start from Today without catch-up copy.
- Skill-Map node copy must describe competence, not reward status.
- Mastery Moments should be short, encouraging, factual, and non-celebratory.
- Repeated generic phrases such as "sinnvoll", "helpful", "ready", and "continue" should be varied by context and replaced with concrete node or task names when available.

## Multilingual Guidelines

Requirements:

- UI chrome must use translation keys, not hard-coded display strings.
- Use native browser/OS locale detection before explicit user preference exists.
- Use a Settings control for explicit language choice.
- Use BCP 47 locale tags.
- Set `<html lang>` to the active UI locale.
- Use `Intl.DateTimeFormat`, `Intl.NumberFormat`, `Intl.RelativeTimeFormat`, and `Intl.ListFormat` for locale-sensitive formatting.
- Support pluralization through the i18n library, not string concatenation.
- Do not use flags as language labels.
- Do not machine-translate backend learning content in the browser.

Content ownership:

- Frontend owns app chrome translations such as buttons, labels, loading states, validation text, and navigation.
- Backend owns learning content such as task prompts, answer choices, explanations, and feedback unless the API switches to stable translation keys. V1 Today Actions do not include backend-owned reason strings.

Layout requirements:

- Buttons and action cards must tolerate longer German and English strings.
- Text must wrap without overlapping controls.
- Avoid fixed-width copy containers that only fit one language.
- Tests should include at least English and German strings.

## Keyboard And Focus

Requirements:

- All controls are reachable by keyboard.
- B4 Energy Mode is implemented as a real radio group or accessible segmented control.
- Focus moves to the screen heading after navigation.
- On validation failure, focus moves to the first invalid input.
- Modal dialogs should be avoided in Slice 1 unless necessary.
- Skip and Unsure must be keyboard reachable and not hidden behind hover-only UI.

## Forms

Requirements:

- Every input has a visible label.
- Validation errors are connected with `aria-describedby`.
- Error text is placed near the relevant input.
- Submit buttons communicate pending state.
- Multiple choice answers use native radios where possible.
- Number inputs include unit text when provided by the API.

## Announcements

Use `aria-live="polite"` for:

- Feedback result.
- Validation summary.
- Network retry result.
- B4 Today refresh completion when triggered by energy mode changes.

Avoid noisy live regions for ordinary loading skeletons.

## Color And Contrast

Requirements:

- B4 red/yellow/green mode is not communicated by color alone.
- B4 mode labels must be visible as text.
- Contrast meets WCAG AA for text and controls.
- Focus outlines are visible.
- Disabled states remain readable.

Color semantics for B4 Energy Mode:

- `red` means low energy or short work, not danger.
- `yellow` means normal work, not warning.
- `green` means deeper work, not success.

## Mobile

Requirements:

- Today actions are easy to tap on small screens.
- The Today page should not require horizontal scrolling.
- Task input and actions remain visible without cramped controls.
- Feedback primary action is easy to reach.
- Text must wrap cleanly inside buttons and action cards.
- Mobile layout must work with longer translated labels.

## Accessibility Test Checklist

Before accepting Slice 1:

- Keyboard through Login, Today, Task, Review, and Feedback.
- Screen reader labels checked for Today actions, task inputs, review controls, Unsure, and Skip.
- No color-only meaning.
- Focus management verified after route changes and validation errors.
- Mobile viewport checked in Playwright.
- Today still renders max three actions at mobile width.
- English and German UI labels checked for wrapping and accessible names.
- No XP, badge, streak, leaderboard, reward level, catch-up, lost-progress, or backlog-pressure copy appears in UI strings or fixtures.
- Unsure and Skip controls are reachable and clearly labelled.
- B4 Energy Mode and Snooze get separate accessibility checks when implemented.
