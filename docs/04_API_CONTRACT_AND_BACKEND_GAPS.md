# API Contract And Backend Gaps

This document maps the first frontend slice to the documented Laravel API and records current integration risks.

## Current Backend Reality

As of the first frontend implementation pass, the V1 Integrated Learning Loop and B4 hardening routes exist in the backend and have backend tests:

- `GET /api/status`
- `GET /sanctum/csrf-cookie`
- `POST /login`
- `POST /logout`
- `GET /api/user`
- `PUT /api/user/preferences`
- `GET /api/today`
- `POST /api/today/mode`
- `GET /api/learning-paths`
- `GET /api/learning-paths/{id}`
- `POST /api/learning-paths/{id}/start`
- `GET /api/nodes`
- `GET /api/nodes/{id}`
- `GET /api/nodes/{id}/tasks`
- `GET /api/nodes/{id}/prerequisites`
- `GET /api/tasks/{id}`
- `POST /api/task-attempts/start`
- `POST /api/task-attempts/{id}/submit`
- `GET /api/reviews/due`
- `GET /api/reviews/{id}`
- `POST /api/reviews/{id}/answer`
- `POST /api/reviews/{id}/snooze`
- `GET /api/progress/summary`
- `GET /api/progress/paths/{id}`

Sanctum SPA auth, credentialed CORS, stateful frontend-domain hardening, preference persistence, node APIs, review due/snooze, path progress, validation/ownership matrix, and expanded seed breadth are implemented in the backend. The frontend now runs against these real V1/B4 contracts and includes a local real-backend smoke.

## V1 Endpoint Map

### Auth

V1 required if the first slice uses Sanctum login, and documented in `backend/docs/05_API_SPEC.md`:

- `GET /sanctum/csrf-cookie`
- `POST /login`
- `POST /logout`
- `GET /api/user`

Contract decision: use Laravel Sanctum cookie-based SPA auth. `GET /api/user` returns the current user plus persisted `locale` and `timezone`.

### User Preferences And Locale

V1 required for defaults; B4 implements persisted preferences:

- `GET /api/user` with locale preference fields
- `PUT /api/user/preferences`

Minimum preference fields:

- `locale`: BCP 47 UI locale, for example `en`, `de`, or `de-DE`.
- `timezone`: IANA timezone if the backend needs date calculations or display alignment.

Future field, not part of Slice 1:

- `content_locale`: language for learning content if content translation diverges from UI translation.

Slice 1 content decision:

- Backend learning content and feedback are German for the first real slice.
- Frontend app chrome is German and English.

Frontend fallback before persisted preferences load:

- Detect native browser locale through `navigator.languages`.
- Use `VITE_DEFAULT_LOCALE`, then the hard fallback locale.

### Today

Required:

- `GET /api/today`
- `POST /api/today/mode` exists in B4 but Slice 1 does not render Energy Mode controls
- `GET /api/progress/summary`

Contract expectations:

- `GET /api/today` returns `data` with zero to three actions.
- Each V1 action includes only `type`, `title`, `estimated_minutes`, `priority`, and `target`.
- V1 `meta` includes `limit`; it does not include `mode` or `hidden_due_reviews`.
- V1 `GET /api/today` accepts no `mode` query parameter and returns no action `reason`.
- The frontend must never render more than three actions, even if the backend accidentally returns more.

Contract decision: Slice 1 does not use Today Energy Mode. `POST /api/today/mode` is implemented in B4 but is not called or rendered by the first frontend slice.

Contract decision: backend owns German learning content and feedback display strings, including action `title`, task prompts, answer choices, explanations, and grading feedback. V1 actions do not include `reason`. Frontend owns app chrome translations.

### Start Path

Required:

- `POST /api/learning-paths/{id}/start`
- `GET /api/learning-paths`
- `GET /api/learning-paths/{id}` exists but Slice 1 only needs the compact list

Contract expectations:

- V1 starts the initial Algebra Foundations path from a Today `start_path` action target.
- V1 does not require a path list or broad path browser.
- B4 list returns active paths only.
- Start is idempotent.
- Starting a path affects subsequent `GET /api/today` results.
- Algebra Foundations should be available as the initial useful path.

Contract decision: do not use older subject/enrollment route shapes such as `GET /api/subjects`, `GET /api/subjects/{subject}/learning-paths`, or `POST /api/enrollments` unless `backend/docs/05_API_SPEC.md` changes.

### Task

Required:

- `GET /api/tasks/{id}`
- `POST /api/task-attempts/start`
- `POST /api/task-attempts/{id}/submit`
- `POST /api/task-attempts/{id}/self-check` is Later

Contract expectations:

- Task detail includes prompt, task version id, type, input metadata, and estimated minutes.
- Task detail never exposes the correct answer.
- Attempt start freezes the task version.
- Submit returns `result`, `feedback_key`, `feedback_text`, mastery status, and `review_created`.
- V1 submit does not return `completion_state`, `challenge_options`, or `mastery_score`.
- Auto-graded submit sends exactly one of `answer` or `result: "unsure"|"skipped"`.
- V1 supports numeric tasks. Multiple Choice is B4. Self-check and interactive task types are Later unless the backend API spec deliberately changes.
- Later Self-check accepts `correct`, `incorrect`, `unsure`, and `skipped`.

### Review

Required:

- `GET /api/reviews/{id}`
- `POST /api/reviews/{id}/answer`
- `GET /api/reviews/due` is B4 hardening; V1 navigates from Today directly to one review by id
- `POST /api/reviews/{id}/snooze` is B4 hardening

Contract expectations:

- V1 does not call `GET /api/reviews/due` and does not render Snooze.
- B4 Due Reviews are capped for UI use.
- Answering a review updates the review schedule and mastery state.
- B4 Snoozing never improves mastery.
- Review detail returns enough prompt data to render a review and never exposes the correct answer.

### Progress

Required:

- `GET /api/progress/summary`
- `GET /api/progress/paths/{id}` is B4 hardening
- `GET /api/progress/paths/{id}/skill-map` is Later

Contract expectations:

- Progress is compact.
- Progress is based on mastery, attempts, and reviews, not time spent.
- `reviews_due` is calm orientation for currently due Review work, not debt or a remaining-work list.
- Slice 1 renders only compact Progress Summary, not path progress detail, Skill-Map, or a full analytics dashboard.

## Error Contract

Expected common errors:

- `401`: unauthenticated.
- `403`: forbidden.
- `404`: missing or inactive resource.
- `409`: duplicate or already completed attempt.
- `422`: validation failed.

Validation shape:

```json
{
  "message": "The given data was invalid.",
  "errors": {
    "field": ["Specific validation message."]
  }
}
```

The frontend should normalize these into typed errors:

- `UnauthenticatedError`
- `ForbiddenError`
- `NotFoundError`
- `ConflictError`
- `ValidationError`
- `NetworkError`
- `ContractParseError`
- `UnknownApiError`

## Integration Readiness Checklist

The backend is ready for real frontend integration when:

- All Slice 1 routes are registered.
- All authenticated routes reject unauthenticated users.
- User-owned state is isolated between users.
- The Today endpoint is capped at three actions.
- V1 Today accepts no `mode`, returns `meta.limit`, and exposes no `reason` or `hidden_due_reviews`.
- Incorrect, unsure, and skipped attempts create or update reviews.
- Task and review prompt endpoints do not expose correct answers.
- Progress summary is available.
- Sanctum SPA auth is documented and tested from a separate frontend origin.
- Locale preference contract is implemented.
- Backend-provided learning content and frontend-owned chrome translations are respected.
- Feature tests cover the endpoint list in `backend/docs/11_TEST_PLAN.md`.
