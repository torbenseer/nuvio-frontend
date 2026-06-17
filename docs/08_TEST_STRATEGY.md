# Test Strategy

This document defines the frontend test strategy for Slice 1.

## Test Layers

Use:

- Vitest for units and small integration tests.
- React Testing Library for component behavior.
- MSW for API contract mocks.
- Zod parsing in tests and runtime API code.
- Playwright for browser flows.

## Unit Tests

Cover pure helpers:

- API error normalization.
- Zod schema parsing helpers.
- Query key factories.
- Today action cap helper if implemented client-side as a defensive layer.
- Route target mapping from Today actions.
- Locale resolution order.
- Translation key lookup and fallback behavior.
- Native `Intl` formatting wrappers.

Acceptance:

- V1 API client cannot attach `mode` to `GET /api/today`.
- API errors map to stable frontend error types.
- More than three Today actions are defensively capped.

## Component Tests

Cover:

- Login form pending, success, invalid credentials, and network failure.
- Today renders zero, one, two, and three actions.
- Today never renders a fourth action.
- No-enrollment state offers path start.
- Hidden backlog metadata is ignored and never rendered in V1 fixtures.
- Today action `reason` is ignored and never rendered in V1 fixtures.
- Progress summary stays compact.
- Task number input payload.
- Task multiple choice payload in B4 tests only.
- Self-check payload in Later tests only.
- Unsure and Skip controls.
- Field-level `422` validation errors.
- `401` redirects through auth handling.
- `409` duplicate submit state.
- Language selector behavior.
- German and English UI text wrapping for Today actions and task controls.
- Forbidden reward/pressure copy scan for visible UI strings and fixtures.

## MSW Contract Tests

Mock these endpoints:

- `GET /sanctum/csrf-cookie`
- `POST /login`
- `POST /logout`
- `GET /api/user`
- `GET /api/today`
- `GET /api/progress/summary`
- `POST /api/learning-paths/{id}/start`
- `GET /api/tasks/{id}`
- `POST /api/task-attempts/start`
- `POST /api/task-attempts/{id}/submit`
- `GET /api/reviews/{id}`
- `POST /api/reviews/{id}/answer`
- `PUT /api/user/preferences` only if persisted preferences are included in V1

B4 MSW contracts, tested separately when implemented:

- `POST /api/today/mode`
- `GET /api/learning-paths`
- `GET /api/learning-paths/{id}`
- `GET /api/reviews/due`
- `POST /api/reviews/{id}/snooze`
- `GET /api/progress/paths/{id}`

Later MSW contracts:

- `POST /api/task-attempts/{id}/self-check`
- Skill-Map endpoints
- Challenge Options

Each MSW fixture should be parsed with the same Zod schemas used by the API client. Tests should fail when the mocked contract drifts from documented expectations.

MSW contract tests prove frontend schemas and fixtures. They do not replace real Laravel API smoke tests.

## Playwright Flows

Required browser checks:

- Login happy path.
- Expired session routes to Login.
- Today no-enrollment state.
- Start path then return to Today.
- Today with one action.
- Today with exactly three actions.
- Today response with four actions still displays only three.
- Task correct flow.
- Task unsure flow.
- Task skip flow.
- Review answer flow.
- API unavailable state.
- Mobile Today layout.
- Keyboard navigation through Today and Task.
- Keyboard navigation through Review and Feedback.
- Screenreader labels for Login, Today actions, numeric input, Unsure, Skip, and Review answer controls.
- Settings language change.
- Reload after language change.
- Browser locale default with no saved setting.
- German locale mobile layout.

B4/Later browser checks are separate and must not be required for V1:

- Energy Mode requests short work.
- Review snooze flow.
- Self-check unsure flow.
- Multiple choice task flow.
- Skill-Map navigation.

## Real Backend Integration Tests

Do not rely on real backend integration until the Laravel API routes and tests exist.

Once backend readiness is met, add a small real-backend Playwright suite:

- Login.
- Start path.
- Today returns max three.
- Today returns due Review actions before Start Path and Task actions.
- Today response includes `meta.limit` and no `mode`, `reason`, `hidden_due_reviews`, `missed_days`, `overdue_count`, or `catch_up_required`.
- Today action titles are concrete and never generic "Aufgabe" when a LearningNode title is available.
- Return after a 14-day break shows max three useful actions and no guilt, loss, catch-up, missed-day, overdue, or debt copy.
- Start task.
- Submit incorrect or unsure.
- Incorrect, Unsure, and Skip responses include `next_state` and `review_scheduled`.
- Duplicate submit produces the documented `409` or idempotent stored result behavior.
- Review is created or appears later according to backend test clock/setup.
- Completed review cannot be answered again.
- Task and Review reads do not leak answers.
- Progress summary updates.

Keep MSW tests as contract and UI tests even after real backend integration exists.

## Test Data Principles

Use fixtures that reflect the product constraints:

- Algebra Foundations as first path.
- Due review before new task.
- Start Path via Today Action.
- `reviews_due` as calm, non-pressure orientation in Progress Summary.
- `next_state` and `review_scheduled` as friendly, non-pressure Feedback orientation.
- Unsure and skipped outcomes that create review work.
- Completed available work with no forced action.
- English and German app chrome with German backend learning content.

Avoid fixtures for out-of-scope features:

- XP.
- Streaks.
- Streak freezes.
- Badges.
- Achievements.
- Leaderboards.
- Reward levels.
- Catch-up debt.
- Missed-day count.
- Overdue count.
- Pressure reason.
- Lost-progress state.
- Comeback streaks.
- Countdown pressure.
- Artificial scarcity.
- Lootbox-like reward reveals.
- Attendance rewards.
- AI messages.
- Simulation actions.
- Payment state.
- Custom task authoring.
- Energy Mode in V1.
- `GET /api/reviews/due` in V1.
- Snooze in V1.
- Skill-Map in V1.
- Challenge Options in V1.
- Self-check in V1.

## Acceptance Gate

Slice 1 is test-ready when:

- All used API responses have Zod schemas.
- MSW fixtures parse through those schemas.
- Component tests cover all primary states.
- Playwright covers the full learner loop.
- Accessibility checks cover keyboard, labels, focus, and mobile.
- Multilingual UI behavior is covered for at least English and German.
- No test fixture introduces out-of-scope product concepts.
- Completion State, Mastery Moment, Skill-Map, and challenge-choice fixtures use competence evidence only.
- V1 fixtures contain no Energy Mode, Reviews-Due list, Snooze, Skill-Map, Self-check, or Challenge Options.
