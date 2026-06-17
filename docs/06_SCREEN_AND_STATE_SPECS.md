# Screen And State Specs

This document defines the screens and UI states for the first integrated frontend slice after the V1 API subset exists.

## Slice Flow

`Login -> Today -> Start Path if needed -> Task or Review -> Feedback -> Today`

Today remains the home screen. There is no dashboard, path browser, analytics view, streak page, AI panel, simulation view, payment page, or custom task builder. Settings exists only if language/locale persistence is part of V1; otherwise locale can use browser/OS and local fallback behavior.

Motivation model:

- Competence feedback is allowed: current status, review due status, retained status, and next useful action.
- Helpful structure is allowed: capped Today actions, small tasks, Review before new learning, compact Progress Summary.
- V1 playfulness is limited to calm learning interaction and visible competence state. Completion States and Mastery Moments are B4. Skill-Map and optional learning challenge choices are Later.
- Controlling gamification is not allowed: XP, badges, achievements, streaks, ranks, reward levels, collections, or social comparison.
- Pressure mechanics are not allowed: catch-up debt, lost progress, daily obligation, failure framing, or backlog urgency.

## Login

Purpose: authenticate the learner.

Uses:

- `GET /sanctum/csrf-cookie`
- `POST /login`
- `GET /api/user`

Primary states:

- Idle.
- Submitting.
- Invalid credentials.
- Network/API unavailable.
- Already authenticated.

Acceptance criteria:

- Login succeeds through Sanctum cookie auth.
- Submit is disabled while pending.
- `401` or invalid credentials are shown clearly and without blame.
- Successful login lands on Today.

## Today

Purpose: answer "What should I do next?" without planning.

Uses:

- `GET /api/today`
- `POST /api/today/mode` is B4
- `GET /api/progress/summary`

Layout:

- Top: concise Today heading and current session state.
- No Energy Mode selector in V1.
- Main: zero to three recommended actions.
- Secondary: compact progress summary.
- Later: compact Skill-Map preview link or inline strip.
- No hidden backlog note in V1.

Today actions:

- `review`: start review flow.
- `task`: start task flow.
- `start_path`: open Start Path flow.
- `progress_only` or empty state: show completion state without forcing work.

Opening copy:

- Normal Today uses short product chrome such as "Heute" plus a friendly concrete helper like "Such dir einen Einstieg aus. Einer reicht."
- Returning after a pause may use "Schön, dass du wieder da bist. Wir machen hier weiter." or "Wir machen einfach hier weiter."
- If a task or node title is known, prefer concrete action titles such as "Lineare Gleichungen üben" over generic motivation copy.
- Avoid repeating "sinnvoll" across heading, helper text, and actions.
- Today must not begin with "overdue", "missed", "catch up", "nachholen", "verpasst", "Rückstand", or equivalent pressure language.

Primary states:

- Loading.
- Loaded with no enrollment.
- Loaded with one action.
- Loaded with two or three actions.
- Loaded with no available work.
- Backend returns more than three actions.
- API unavailable.
- Unauthenticated.

Rules:

- Render at most three actions under all circumstances.
- Due reviews are presented before new learning if the backend sends them first.
- The first visible action should feel like a small entry point and show estimated time, such as "ca. 5 Min."
- Review is rendered as normal work, such as "Review zu linearen Gleichungen" or "Nach Abstand erneut abrufen", not as overdue work.
- Do not render a backlog list.
- Do not show streaks, badges, XP, levels, leaderboards, or celebrations.
- Do not show streak freezes, achievements, ranks, leagues, collections, reward levels, or catch-up states.
- Do not frame hidden reviews as backlog debt or missed work.
- Do not use "level unlocked"; use "next step available".
- B4 Energy Mode labels `red`, `yellow`, and `green` must be visible as labels, not only colors.

Acceptance criteria:

- V1 calls `GET /api/today` without `mode`.
- V1 ignores and does not render `hidden_due_reviews` if an invalid fixture accidentally includes it.
- V1 Today Actions render no backend `reason`.
- No-enrollment state offers exactly one path-starting path forward.
- Returning-after-break state shows at most three useful actions and no missed-day count.

## Skill-Map

Status: **Later**, not part of V1.

Purpose: provide a compact secondary view of Algebra Foundations without replacing Today.

Uses:

- `GET /api/progress/paths/{id}/skill-map` when Later contract exists
- `GET /api/progress/paths/{id}` is B4 path progress detail, not a V1 fallback

Layout:

- Small LearningNode map or strip.
- Node label.
- Node competence state.
- Optional "ready to review" indicator.
- Optional "next step available" indicator.

Allowed node states:

- `unknown`
- `practiced`
- `review_due`
- `retained`

Rules:

- Today remains the main action surface.
- Skill-Map is secondary navigation and status, not a dashboard.
- Nodes show competence state, not reward status.
- Review nodes should read as "ready to review" or "reactivate".
- No stars, level numbers, badge slots, achievement slots, reward locks, leaderboards, or backlog lists.

Acceptance criteria:

- Map renders from LearningPath, LearningNodes, Review, and MasteryState data.
- Map never creates more than three Today actions.
- Review-ready nodes do not look punitive.

## Start Path

Purpose: let a learner start the first path when Today indicates no active enrollment.

Uses:

- `POST /api/learning-paths/{id}/start`
- V1 receives the path id from the Today `start_path` action
- `GET /api/learning-paths` and `GET /api/learning-paths/{id}` are B4

Layout:

- V1: single Start Path confirmation or direct start from Today action.
- B4: compact path list. Algebra Foundations should be first if present. One primary start action per path.

Primary states:

- Loading paths.
- Empty paths.
- Starting path.
- Start succeeded.
- Start error.

Rules:

- This is not a broad catalog browser.
- Do not add filters, subject exploration, recommendations, or custom paths in Slice 1.

Acceptance criteria:

- Starting the same path twice is handled idempotently.
- On success, invalidate Today and Progress and return to Today.

## Task

Purpose: complete one small learning task.

Uses:

- `GET /api/tasks/{id}`
- `POST /api/task-attempts/start`
- `POST /api/task-attempts/{id}/submit`
- `POST /api/task-attempts/{id}/self-check` is Later

Supported input kinds:

- V1: Number.
- B4: Multiple choice.
- Later: Self-check and interactive task types.

Primary actions:

- Submit.
- Unsure.
- Skip.

Primary states:

- Loading task.
- Starting attempt.
- Ready.
- Submitting answer.
- Marking unsure.
- Skipping.
- Validation error.
- Already submitted or duplicate submit.
- Task unavailable.
- API unavailable.

Rules:

- The frontend must not reveal or infer the correct answer.
- Disable answer controls while submit is pending.
- Keep the learner's typed answer during recoverable network failures.
- Unsure and Skip are normal options, not error states.
- Submit, Unsure, and Skip must all be visible and reachable in the primary task control area.
- Incorrect result treatment must be constructive rather than red failure styling.
- Incorrect, unsure, and skipped paths should use friendly, steady copy.
- Numeric task remains V1-capable.
- Multiple Choice must not be required by V1 screens.
- Self-check must not be rendered in V1.
- Later interactive Algebra tasks must still submit through TaskAttempt APIs.

Acceptance criteria:

- Attempt start stores the task version returned by the backend.
- Submit sends payload shape agreed with the backend.
- Correct, incorrect, unsure, and skipped outcomes can reach Feedback.

## Review

Purpose: answer due review work created from weak learning evidence.

Uses:

- `GET /api/reviews/{id}`
- `POST /api/reviews/{id}/answer`
- `GET /api/reviews/due` is B4
- `POST /api/reviews/{id}/snooze` is B4

Primary states:

- Loading review.
- Ready.
- Answering.
- Snoozing in B4 only.
- Validation error.
- Review no longer due.
- Review unavailable.

Rules:

- Review work should feel like normal learning, not punishment.
- V1 opens Review from a Today action target and does not fetch the due-review list.
- B4 Snooze does not imply progress.
- B4 Snooze does not protect a streak, repair a missed day, or create a reward.
- Review flow should reuse task input components where possible.

Acceptance criteria:

- Correct review completion returns Feedback and refreshes Today and Progress.
- Incorrect, unsure, or skipped review remains supportive and can schedule near-term review.

## Feedback

Purpose: close the loop after task or review submission.

Sources:

- Task submit response.
- Self-check response in Later only.
- Review answer response.

Layout:

- Result heading.
- Short feedback body from backend where available.
- No V1 Completion State.
- No V1 Mastery Moment.
- No V1 challenge choices.
- Optional note when review work was created.
- One primary action: return to Today.

Rules:

- No XP.
- No streaks.
- No badges.
- No shame language.
- Do not add confetti or reward loops.
- Do not use "failed", "behind", "catch up", "lost progress", "save your streak", or equivalent pressure copy.
- Review-created states may say that Nuvio will bring the work back later.
- Incorrect may say "Noch nicht ganz. Das ist ein guter Punkt für die nächste Wiederholung."
- Unsure may say "Unsicher markiert. Gute Entscheidung, das später noch einmal zu sehen."
- Skip may say "Übersprungen. Du kannst die Stelle später wieder aufnehmen."
- Correct may say "Richtig. Das sitzt für jetzt."
- Review retention may say "Behalten. Du hast es nach Abstand wieder abrufen können."
- B4 Completion States must be brief: "Schritt abgeschlossen", "Review geplant", "Behalten".
- B4 Mastery Moments appear only after real evidence such as correct Review or retained transition.
- Later challenge choices are optional and limited to similar task, slightly harder, or short review.

Acceptance criteria:

- Returning to Today refetches Today and Progress.
- Feedback copy treats unsure and skip as valid ways to continue.
- Feedback copy treats review due as normal learning work.
- V1 Feedback shows no Challenge Options.
- B4 Completion State and Mastery Moment do not use reward inventory, confetti loops, or level unlock copy.

## Settings

Purpose: let the learner choose app language and locale behavior without creating a profile dashboard.

Uses:

- `GET /api/user`
- `PUT /api/user/preferences`

Layout:

- Language selector.
- Timezone selector.
- Explanation-free controls with clear labels.
- One save action, or immediate save if interaction is simple and reliable.

Primary states:

- Loading preferences.
- Ready.
- Saving.
- Saved.
- Save error.
- Backend preference save unavailable.

Rules:

- Default to native browser/OS language when no user preference exists.
- Use BCP 47 locale tags.
- Update document `lang` after language changes.
- Do not add profile editing, notification settings, billing settings, or learning customization in Slice 1.
- Do not use flags as language selectors; languages and regions are not the same thing.

Acceptance criteria:

- Learner can choose a supported UI language.
- Setting survives reload through backend preference persistence.
- Native browser/OS locale is honored before an explicit setting exists.
- Today, Task, Review, Feedback, and Settings chrome render in the selected language.
- Learning content localization follows the backend contract; Slice 1 backend learning content is German, and the frontend must not machine-translate it.
