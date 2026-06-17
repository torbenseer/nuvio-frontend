# Implementation Tickets

This document breaks the first frontend slice into implementable tickets. Release gates are canonical in `../../backend/docs/14_RELEASE_ROADMAP.md`; this document uses `Phase` headings as frontend implementation ticket groups, not product phases.

## Phase 0: Contract Readiness

### Ticket 0.1: Freeze Slice 1 API Contract

Outcome:

- Keep the resolved `mode` contract aligned across backend and frontend docs.
- Confirm path start endpoint.
- Confirm progress endpoint names.
- Confirm review detail/start contract.
- Confirm auto-graded Unsure and Skip payloads.
- Confirm Sanctum auth response shapes.
- Confirm locale preference fields and persistence endpoints.
- Confirm backend-provided learning content is German for Slice 1.

Acceptance:

- Frontend docs and backend docs name the same endpoints.
- Every Slice 1 endpoint has response examples.
- Every mutation has request examples.
- Slice 1 task type is limited to `numeric`; multiple choice is B4 and self-check is Later.

### Ticket 0.2: Backend Integration Readiness Check

Outcome:

- Verify Slice 1 routes exist in Laravel.
- Verify backend feature tests cover auth, Today, path start, task attempt, review, and progress.

Acceptance:

- `php artisan route:list --path=api` shows required learner routes.
- Backend tests cover the endpoint list required by `backend/docs/11_TEST_PLAN.md`.

## Phase 1: Frontend Foundation

### Ticket 1.1: Scaffold App

Tasks:

- Create Vite React TypeScript app.
- Add Tailwind CSS.
- Add Vitest and React Testing Library.
- Add Playwright.
- Add basic linting and formatting.

Acceptance:

- App starts locally.
- Unit test command passes.
- Playwright smoke test runs.

### Ticket 1.2: Runtime Config

Tasks:

- Add `VITE_API_BASE_URL`.
- Add typed config loader.
- Fail clearly in development when config is missing.

Acceptance:

- API base URL is not hard-coded.
- Tests can override config.

### Ticket 1.3: API Client And Error Model

Tasks:

- Implement fetch wrapper with `credentials: "include"`.
- Normalize `401`, `403`, `404`, `409`, `422`, network errors, and contract parse errors.
- Parse responses with Zod.

Acceptance:

- Component code receives typed success data or typed errors.
- Validation errors preserve field error details.

### Ticket 1.4: Query And Router Providers

Tasks:

- Add TanStack Query provider.
- Add TanStack Router.
- Define public and protected route groups.
- Add query key conventions.
- Add i18n provider boundary.

Acceptance:

- Protected routes require session.
- Query invalidation conventions are documented in code comments or local docs.
- Active locale is available to all routed screens.

### Ticket 1.5: Internationalization Foundation

Tasks:

- Choose a small React-compatible i18n library with pluralization and lazy locale loading.
- Add supported locale config.
- Add native locale detection from `navigator.languages`.
- Add fallback locale behavior.
- Set document `lang` when active locale changes.
- Add `Intl` wrappers for dates, numbers, relative time, and lists.

Acceptance:

- App chrome can render in at least English and German.
- Missing translation keys fail loudly in tests or development.
- No UI string is hard-coded inside Slice 1 screen components unless it is test-only.

### Ticket 1.6: Design Tokens And Core UI Components

Tasks:

- Implement color, spacing, radius, typography, and focus tokens from `11_UI_GUIDELINE.md`.
- Build `Button`, `Field`, `TodayAction`, `ProgressSummary`, `WorkSurface`, `ActionBar`, `FeedbackResult`, `EmptyState`, and `Toast` primitives.
- Add copy fixtures for German and English app chrome before building screens.
- Add a forbidden-copy test fixture for reward, pressure, and generic filler language.

Acceptance:

- Screens do not use default template styling or ad hoc colors.
- Core components meet touch target, focus, disabled, loading, and wrapping requirements.
- German and English sample strings fit mobile widths without overlap.
- Copy fixtures include context-specific labels for navigation, actions, validation, empty states, and feedback.

## Phase 2: Auth

### Ticket 2.1: Session Query

Tasks:

- Add `GET /api/user` schema.
- Add current session query.
- Add protected route loader or guard.

Acceptance:

- Authenticated user reaches Today.
- `401` routes to Login.

### Ticket 2.2: Login

Tasks:

- Build Login screen.
- Call CSRF endpoint before login.
- Submit credentials to Laravel.
- Load session after success.

Acceptance:

- Pending, invalid, and network states are covered by tests.
- Successful login redirects to Today.

### Ticket 2.3: Logout

Tasks:

- Add logout mutation.
- Clear query cache after logout.
- Route to Login.

Acceptance:

- Logout works from protected app shell.
- Expired logout still clears local session state.

## Phase 3: Today

### Ticket 3.1: Energy Mode Selector

Tasks:

- Build accessible red/yellow/green selector.
- Persist or post selected mode if contract supports it.
- Refetch Today on mode change.

Acceptance:

- Keyboard and pointer interactions work.
- Selected mode is visible as text.
- Mode is sent as `mode`.

### Ticket 3.2: Today Query And Action List

Tasks:

- Add Today schemas.
- Render zero to three actions.
- Defensively cap frontend rendering at three.
- Route actions to Start Path, Task, or Review.
- Use the `TodayAction` component style from `11_UI_GUIDELINE.md`: action marker, concrete title, metadata row, and aligned action button.

Acceptance:

- Today never renders a fourth action.
- Hidden backlog is summarized only.
- Due review actions are not expanded into a backlog list.
- Today does not look like a generic dashboard card grid.

### Ticket 3.3: Progress Summary

Tasks:

- Add progress summary schema.
- Render compact progress summary.

Acceptance:

- Summary is visible but not dashboard-like.
- No charts, streaks, streak freezes, XP, badges, achievements, leaderboards, reward levels, or collection UI.
- Review due counts are status, not backlog debt.

### Ticket 3.4: Settings Language Preferences

Tasks:

- Add narrow `/settings` route.
- Add language selector.
- Load saved locale from backend if available.
- Persist locale through backend preference endpoint if available.
- Fall back to browser/OS language when no saved preference exists.
- Update app chrome immediately after language change.

Acceptance:

- Learner can switch between supported languages.
- Setting survives reload when persistence exists.
- Settings does not include profile, billing, notifications, learning customization, or dashboard content.
- Language controls are accessible and do not use flags.

## Phase 4: Start Path

### Ticket 4.1: Learning Path List

Tasks:

- Add learning paths schemas.
- Render compact Start Path screen.
- Prioritize Algebra Foundations when present.

Acceptance:

- Empty path state is handled.
- Screen does not become a catalog browser.

### Ticket 4.2: Start Path Mutation

Tasks:

- Call `POST /api/learning-paths/{id}/start`.
- Invalidate Today and Progress.
- Return to Today.

Acceptance:

- Idempotent success is handled.
- Start failure is friendly and retryable.

## Phase 5: Task

### Ticket 5.1: Task Loader

Tasks:

- Add task detail schema.
- Load task prompt and input metadata.
- Start attempt with task version.

Acceptance:

- Correct answer is never rendered.
- Attempt version is frozen from backend response.

### Ticket 5.2: Task Input Components

Tasks:

- Build number input.
- Leave multiple choice for B4.
- Leave self-check for Later.

Acceptance:

- Inputs are labeled.
- Payloads match agreed schemas.
- Validation errors attach to inputs.

### Ticket 5.3: Submit, Unsure, And Skip

Tasks:

- Submit auto-graded answers.
- Support Unsure.
- Support Skip.

Acceptance:

- Pending state prevents double submit.
- `409` duplicate submit is handled.
- Unsure and Skip reach Feedback without shame language.

## Phase 6: Review

### Ticket 6.1: Review Flow Contract Implementation

Tasks:

- Load one review from the Today action target with `GET /api/reviews/{id}`.
- Reuse task input components.

Acceptance:

- Today review action can render a review prompt.
- Missing or stale review returns user to Today with friendly recovery copy.

### Ticket 6.2: Review Answer

Tasks:

- Answer review.
- Invalidate Today and Progress.

Acceptance:

- Correct review reaches Feedback.
- Incorrect, unsure, and skipped states are supportive.
- Snooze is B4 and must not be rendered in V1.

## Phase 7: Feedback

### Ticket 7.1: Feedback Screen

Tasks:

- Render task and review results.
- Show backend feedback.
- Provide one primary return-to-Today action.
- Render frontend fallback copy from the context-specific examples in `11_UI_GUIDELINE.md` when backend feedback is missing.

Acceptance:

- No XP, streaks, streak freezes, badges, achievements, leaderboards, reward levels, catch-up copy, lost-progress copy, or confetti.
- Review-created state explains that Nuvio will bring work back later.
- Unsure and Skip states are treated as valid recovery signals.
- Incorrect answers are not styled as system errors.

## Phase 8: Test And Hardening

### Ticket 8.1: MSW Contract Fixture Suite

Tasks:

- Add handlers for all Slice 1 endpoints.
- Parse fixtures with Zod.

Acceptance:

- Contract drift fails tests.

### Ticket 8.2: Component Test Coverage

Tasks:

- Cover all primary screen states.
- Cover error and validation states.

Acceptance:

- Today cap, Login, Task, Review, and Feedback have meaningful tests.
- Tests cover forbidden motivation copy and fields: XP, badges, achievements, streaks, ranks, reward levels, catch-up, behind, failed, and lost progress.
- Tests cover repeated generic copy patterns called out in `11_UI_GUIDELINE.md`, especially overuse of "sinnvoll" across the same screen.

### Ticket 8.3: Playwright Flow Coverage

Tasks:

- Add browser flows for Login, Today, Start Path, Task, Review, Feedback, API unavailable, and mobile.
- Add browser flows for Settings language change and native browser locale fallback.

Acceptance:

- Full Slice 1 learner loop passes under MSW.
- Mobile Today remains usable and capped.
- English and German UI flows pass with German backend learning content.
- Returned-after-break and hidden-backlog states use friendly, non-pressure copy.

### Ticket 8.4: Real Backend Smoke Suite

Tasks:

- Add a minimal Playwright project against real Laravel once backend routes are ready.

Acceptance:

- Real API smoke test covers login, Today, task attempt, feedback, and progress.
