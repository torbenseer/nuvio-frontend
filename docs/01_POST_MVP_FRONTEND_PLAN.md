# Nuvio First Frontend Slice Plan

This plan defines the first frontend slice after the V1 API subset exists in backend routes and tests. It is intentionally narrow: prove the learner loop without adding dashboards, gamification, AI, simulations, payments, or custom content.

## Repo Reality Check

The backend V1 Integrated Learning Loop exists in `backend/routes/api.php` and is covered by backend tests. B4 API hardening is not complete yet.

Plan the frontend against the V1 subset in `../../backend/docs/05_API_SPEC.md`. Do not start application code in this repository until a frontend implementation task is explicitly requested. Full B4 API completeness remains required before Private Alpha readiness.

## 1. Recommended Stack

Use a React SPA stack:

- Vite
- React
- TypeScript
- TanStack Router
- TanStack Query
- Zod
- React Hook Form
- Tailwind CSS
- Vitest
- React Testing Library
- MSW
- Playwright

Do not use Next.js for the first slice.

Reasoning:

- The first Nuvio frontend is a protected learner app, not a public SEO surface.
- The core flow is API-first: Login -> Today -> Task/Review -> Feedback -> Today.
- SSR and server components add complexity without helping the first learner loop.
- Vite keeps the local dev and test setup smaller.
- TanStack Query fits the backend contract well because Today, Progress, Task, Attempt, and Review all map cleanly to queries and mutations.

Reconsider Next.js later only if Nuvio needs public SEO pages, server-rendered content, a combined marketing/app platform, or deployment constraints that favor Next.

## 2. Smallest Useful First Slice

The smallest useful frontend slice is:

Login or pre-provisioned session -> Today -> Start Path if needed -> Task -> Feedback -> Review -> Progress summary.

The slice must preserve the product constraints:

- Today shows at most three actions.
- No dashboard.
- No backlog list.
- Use the Nuvio design system from `11_UI_GUIDELINE.md` instead of default template or demo component styling.
- App chrome copy is specific and varied by context; avoid repeated generic phrasing such as "sinnvoll" as the main voice.
- Energy Mode is B4, not V1.
- Unsure and skipped are first-class actions.
- Feedback is direct and non-shaming.
- Snooze is B4 when the backend supports it.
- Motivation comes from clear next action, competence status, and recovery after interruption.
- V1 playfulness comes from learning interaction and visible competence state. Completion States and Mastery Moments are B4; Skill-Map is Later.
- Progress must not use XP, badges, streaks, achievements, ranks, reward levels, or loss logic.
- The app chrome supports English and German from Slice 1, but backend preference persistence must not block the first functional learning loop.

## 3. Required Screens

### Login

Authenticate the learner through Laravel Sanctum SPA auth.

### Today

Show:

- No Energy Mode selector in V1.
- Zero to three recommended actions.
- A compact progress summary.
- A start-path action when the user has no enrollment.

Do not show charts, dashboards, streaks, badges, or large path browsing.

Allowed progress UI:

- Compact counts for practiced, review due, retained, and due reviews.
- Neutral empty or complete states.
- Status labels based on `unknown`, `practiced`, `review_due`, and `retained`.
- Later compact Skill-Map or Skill-Map preview when the backend supports it.
- B4 Completion States after real task or review actions.
- B4 Mastery Moments after successful Review or retained transition.

Forbidden progress UI:

- XP, badges, achievements, streaks, streak freezes, comeback streaks, leaderboards, reward levels, collection progress, countdown pressure, artificial scarcity, lootbox-like reveals, or backlog debt.

### Start Path

Use only when Today indicates no active enrollment. The first version can list active learning paths and prioritize Algebra Foundations.

### Task

Render the active task prompt and answer UI from API metadata.

Supported first-slice input types:

- Number

Primary actions:

- Submit
- Unsure
- Skip

### Review

Use the same interaction model as Task, with review-specific submit behavior.

### Feedback

Show the result returned by the API and a single primary action back to Today.

### Error/Fallback

Handle unauthenticated, forbidden, missing, validation, conflict, and network states.

### Settings

Use only for language and locale preferences if backend preference support exists in V1. Otherwise use browser/OS language detection and a local setting fallback. This is not a profile dashboard.

Show:

- UI language selector.
- Optional timezone selector if the backend supports it.

Do not show billing, notifications, profile editing, learning customization, or any unrelated settings.

## 4. Screen API Map

### Login

Sanctum SPA auth endpoints:

- `GET /sanctum/csrf-cookie`
- `POST /login`
- `POST /logout`
- `GET /api/user`

These are documented in `backend/docs/05_API_SPEC.md`.

### Today

- `GET /api/today`
- `POST /api/today/mode` is B4/F2 hardening
- `GET /api/progress/summary`

### Start Path

- `GET /api/learning-paths` is B4/F2 hardening
- `GET /api/learning-paths/{id}` is B4/F2 hardening
- `POST /api/learning-paths/{id}/start`

### Task

- `GET /api/tasks/{id}`
- `POST /api/task-attempts/start`
- `POST /api/task-attempts/{id}/submit`
- `POST /api/task-attempts/{id}/self-check` is Later

### Review

- `GET /api/reviews/due` is B4/F2 hardening; V1 can navigate from Today to one review
- `GET /api/reviews/{id}`
- `POST /api/reviews/{id}/answer`
- `POST /api/reviews/{id}/snooze` is B4/F2 hardening

### Feedback

Feedback uses mutation responses from task or review submissions, then refreshes:

- `GET /api/today`
- `GET /api/progress/summary`

### Settings

Backend contract:

- `GET /api/user` includes `locale` and `timezone`
- `PUT /api/user/preferences` only if backend preference support exists in V1

Before backend preference persistence is available locally, use native browser language detection and a local development fallback.

## 5. Auth And Session Approach

Use Laravel Sanctum cookie-based SPA auth.

Frontend rules:

- Always send `credentials: "include"`.
- Call `GET /sanctum/csrf-cookie` before login.
- Login through `POST /login`.
- Determine current auth session through `GET /api/user`.
- Logout through `POST /logout`.
- Redirect global `401` responses to Login.

Backend requirements:

- Configure `SANCTUM_STATEFUL_DOMAINS`.
- Configure CORS with credentials.
- Configure session cookie domain correctly for local and production.
- Ensure CSRF cookie flow works from the frontend origin.

## 5.1 Internationalization And Locale

Use multilingual app chrome from the start.

Rules:

- Resolve locale from user setting, then backend preference, then `navigator.languages`, then default config.
- Use BCP 47 locale tags such as `en`, `de`, and `de-DE`.
- Set the document `lang` attribute when active locale changes.
- Use native `Intl` APIs for dates, times, numbers, relative time, and lists.
- Do not use flags as language controls.
- Do not machine-translate backend learning content in the browser.
- Start with English and German.
- Do not let Settings persistence block the first functional learning loop.

Frontend owns translations for app chrome: buttons, labels, loading states, validation text, errors, Settings, and navigation.

Backend owns German learning content and feedback display strings for the first real slice: task prompts, answer choices, explanations, Today reasons, and grading feedback.

## 6. Loading, Error, And Empty States

### Today

Loading:

- Disable energy mode controls.
- Show compact placeholders for up to three actions.

Empty with no enrollment:

- Show one start-path action.

Empty with completed available work:

- Show a compact reassuring completion state such as "Für den Moment ist alles in Ordnung. Du kannst später weitermachen." plus the Progress Summary.
- Do not create fake tasks.

Hidden backlog:

- V1/B4 UI-facing APIs do not expose hidden backlog counts.
- Never render hidden backlog as a list, debt, failure, catch-up work, or lost progress.

### Task And Review

Loading:

- Show prompt skeleton and disabled answer controls.

Validation:

- Show `422` field errors near the relevant input.

Conflict:

- On duplicate submit or `409`, refresh Today and explain that the attempt was already handled.

Forbidden or missing:

- Show a clear, friendly unavailable state and return to Today.

### Feedback

Correct:

- Show concise positive feedback without XP, streak, or badge language.
- Show a short Completion State when returned by the API.
- Show a Mastery Moment only when returned by real review/mastery evidence.

Incorrect, unsure, skipped:

- Show friendly, factual feedback that names the next system behavior.
- If the API reports a review was created, say that Nuvio will bring it back later.
- Do not use "failed", "behind", "catch up", "lost progress", or daily obligation language.
- Optional challenge choices are limited to similar task, slightly harder, or short review.

Network/API failure:

- Keep the current screen state when possible.
- Offer retry.

## 7. Explicitly Out Of Scope

The first frontend slice must not include:

- Dashboards beyond Today plus compact progress.
- More than three Today actions.
- Streaks.
- Streak freezes.
- Comeback streaks.
- XP.
- Badges.
- Achievements.
- Leaderboards.
- Reward levels.
- Countdown pressure.
- Artificial scarcity.
- Lootbox or slot-machine reward reveals.
- Daily pressure or catch-up flows.
- Gamification loops.
- AI teacher.
- Hints/chat.
- Simulations.
- Payments.
- Custom task creation.
- Admin or CMS.
- Native mobile app.
- Social/community features.
- Large path browser.
- Complex analytics/history pages.
- Settings beyond language and locale preferences.

## 8. V1 Test And Browser Checks

V1 frontend requires:

- One Playwright happy path or smoke flow.
- Basic component tests for Today and Task.
- Basic API client error handling.
- MSW fixtures for the V1 subset.
- Zod parsing for V1 responses.
- String/fixture checks that no XP, badge, streak, achievement, rank, reward level, catch-up, behind, failed, or lost-progress copy is introduced.
- Feedback tests for correct, incorrect, unsure, skipped, and review-created states.
- Completion State rendering tests if the API includes `completion_state`.

## 9. B4/F2 Hardening Tests

### Unit And Component Tests

Cover:

- Today renders at most three actions.
- Energy mode changes query the API with the selected mode.
- Red, yellow, and green states are clear and mutually selected.
- No-enrollment state offers path start.
- Task form submits the correct payload shape.
- Unsure and skip paths call the agreed endpoint and payload.
- `401` redirects to Login.
- `422` renders field-level errors.
- Hidden backlog is summarized, not listed.
- Hidden backlog is not framed as debt, warning, or catch-up work.
- Progress summary renders competence status without XP, badge, streak, rank, reward level, or collection UI.
- Feedback copy treats Review as normal learning work.
- Skill-Map, if implemented, renders competence states only and remains secondary to Today.
- Mastery Moment copy is short, factual, and based on API evidence.
- Locale resolution uses settings first and browser/OS language before fallback.
- English and German UI text fits Today, Task, Review, Feedback, Login, and Settings layouts.
- Document `lang` updates when language changes.

### MSW Contract Tests

Mock:

- Auth session
- Today
- Progress summary
- Task detail
- Attempt start
- Attempt submit
- Start path
- Review detail
- Review answer
- User preferences or locale settings if server-persisted

Use Zod schemas to parse mocked responses so tests fail on drift from the documented API contract.

B4/Later mocks are separate: learning path list/detail, self-check, due reviews, review snooze, Skill-Map, and Challenge Options.

### Playwright Checks

Cover:

- Login happy path.
- Today empty/no enrollment.
- Start path then return to Today.
- Today with one action.
- Today with exactly three actions.
- Today never renders a fourth action.
- Task correct flow.
- Task unsure flow.
- Review answer flow.
- API unavailable state.
- Mobile viewport Today layout.
- Settings language change.
- Browser locale default without saved preference.
- German mobile layout.

## 10. Implementable Frontend Tickets

Start these only after the V1 API subset exists in backend routes and tests.

1. Scaffold Vite React TypeScript app with linting, formatting, Vitest, and Playwright.
2. Add environment config with `VITE_API_BASE_URL`.
3. Add API client with Sanctum cookie support and normalized error types.
4. Add Zod schemas for first-slice API responses.
5. Add TanStack Query provider and query key conventions.
6. Add TanStack Router with public Login and protected app routes.
7. Add session query and logout mutation.
8. Build Login screen.
9. Add design tokens and core components from `11_UI_GUIDELINE.md`.
10. Build minimal app shell with Today as the only main destination.
11. Do not build Energy Mode in V1; leave `POST /api/today/mode` for B4.
12. Build Today query and max-three action list.
13. Build compact Progress Summary component.
14. Build no-enrollment Start Path flow.
15. Build Task loader and task attempt start mutation.
16. Build number answer input.
17. Build submit, unsure, and skip flows.
18. Build Review action flow.
19. Build Feedback screen/state.
20. Add MSW handlers for the first slice.
21. Add component tests for Today, Task form, and error states.
22. Add one Playwright smoke flow for Login/session, Today, Start Path, Task, Review, and Progress summary.
23. Document backend contract gaps before implementation begins.
24. Add i18n foundation with English and German app chrome.
25. Add narrow Settings route only if backend preference support exists in V1; otherwise keep a local locale fallback.

## 11. Playful Without Pressure Tickets

These are small implementation tickets. They do not add XP, badges, streaks, dashboards, or large V1 features.

1. Add B4 Completion State rendering to Feedback for `completion_state.key` and `completion_state.label`.
2. Add copy fixtures for good and forbidden Playful Without Pressure language.
3. Add B4 Mastery Moment rendering for `mastery_moment` only on review/mastery evidence.
4. Draft Later compact Skill-Map planning component behind a future `skill-map` endpoint contract.
5. Add Later task-type specs for equation transformation, error marking, term balancing, and graph manipulation without implementing them in V1.
