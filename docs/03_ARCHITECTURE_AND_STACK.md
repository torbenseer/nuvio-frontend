# Frontend Architecture And Stack

This document defines the default technical shape for the first integrated Nuvio frontend slice after the V1 API subset exists.

## Scope

The first frontend is a protected learner application for the core loop:

`Login -> Today -> Task or Review -> Feedback -> Today`

It is not a marketing site, content publishing system, admin UI, dashboard product, AI surface, simulation runner, payments flow, or gamification layer.

## Recommended Stack

Use:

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

## Why Vite And React

Vite keeps the first implementation small and direct. The frontend is API-first and mostly client-interactive: authenticated session state, Today recommendations, task attempts, feedback, and review mutations. These are natural fits for a single-page React app backed by TanStack Query.

React is a pragmatic default because the planned stack, testing tools, and form/query/router ecosystem all fit the workflow. TypeScript is required because API contract drift is a known risk and should be caught early through schemas and typed call sites.

## Critical View Of Next.js

Do not use Next.js for Slice 1 by default.

Reasons:

- Slice 1 is a protected app, not a public SEO surface.
- The core learner loop is driven by Laravel API calls, not server-rendered content.
- Server Components, route handlers, middleware, and mixed server/client boundaries add complexity without solving a current problem.
- The first slice needs fast local iteration, MSW contract tests, and simple deployment options more than SSR.
- Laravel already owns the backend. Adding a second server framework for the first frontend would split responsibilities too early.

Reconsider Next.js later only if Nuvio needs public SEO pages, server-rendered learning content, a combined marketing/app platform, or deployment constraints that clearly favor Next.js.

## Application Boundaries

The frontend owns:

- UI state.
- Form state.
- Client-side routing.
- API request orchestration.
- Zod parsing of backend responses.
- Loading, empty, error, and retry states.
- Accessibility behavior and focus management.
- Internationalized UI rendering, locale formatting, and native language selection behavior.

The backend owns:

- Authentication.
- Authorization.
- Today selection.
- Energy mode persistence or interpretation in B4.
- Review scheduling.
- Grading.
- Mastery state updates.
- Progress calculation.
- Response contracts.

The frontend must not reimplement Today ranking, grading, review scheduling, mastery scoring, or path progression logic.

## Routing Shape

Use TanStack Router with two route groups:

- Public: `/login`
- Protected: `/`, `/task/$taskId`, `/review/$reviewId`, `/feedback`, `/settings`

The root protected route should load the current session through a query. A missing or expired session redirects to `/login`.

Slice 1 should keep Today as the only main destination. Settings is a narrow utility route for language and locale preferences only. Avoid nav structures that imply a larger dashboard or feature set.

## Data Layer

Use TanStack Query for all remote state.

Recommended query families:

- `session.current`
- `today.current`
- `progress.summary`
- `learningPaths.list` in B4
- `learningPaths.detail(pathId)` in B4
- `tasks.detail(taskId)`
- `reviews.detail(reviewId)`
- `preferences.current` from `GET /api/user`

Recommended mutation families:

- `auth.login`
- `auth.logout`
- `today.setMode` in B4
- `learningPaths.start`
- `taskAttempts.start`
- `taskAttempts.submit`
- `taskAttempts.selfCheck` in Later
- `reviews.answer`
- `reviews.snooze` in B4
- `preferences.updateLocale`

Invalidate `today.current` and `progress.summary` after any task attempt submit, review answer, or path start mutation.

B4 invalidates the same queries after Energy Mode changes and review snooze. Later invalidates them after self-check when that endpoint exists.

Invalidate locale-dependent queries or rerender translated UI after language changes. Do not invalidate learning data solely because display language changed unless backend content localization depends on the locale.

## Runtime Configuration

Expected frontend environment variables:

- `VITE_API_BASE_URL`: Laravel app origin, for example `http://localhost:8000`.
- `VITE_APP_ENV`: optional local/test/production label.
- `VITE_DEFAULT_LOCALE`: optional default locale, for example `en`.

Do not bake localhost URLs into application code.

## Internationalization

Slice 1 should be multilingual from the start. Use native browser/OS signals first, then explicit user settings:

1. User-selected app language from Settings.
2. Backend-stored user preference when available.
3. Browser language from `navigator.languages`.
4. Configured default locale.

Use BCP 47 locale tags, for example `en`, `de`, `de-DE`, and set the document `lang` attribute whenever the active locale changes.

Use platform-native `Intl` APIs for date, time, number, relative time, and list formatting. Avoid hand-built date or pluralization formatting.

## Styling

Use Tailwind CSS with a restrained app-focused visual system:

- Compact layouts.
- Clear hierarchy.
- No decorative dashboards.
- No gamified progress visuals.
- No large path browsing UI.
- Cards only for individual repeated items or focused task surfaces.
- Energy mode colors may support recognition, but text labels must carry meaning.

## Validation Strategy

Use Zod at the API boundary. Every endpoint used by Slice 1 gets a response schema and, where useful, request payload schemas.

Parse API responses before exposing them to UI code. Treat schema parse failures as integration errors with a clear user state and detailed developer logging in development.

## Dependency Discipline

Add libraries only when they directly support Slice 1. Avoid early additions for:

- Charts.
- Animation frameworks.
- Global state libraries.
- Component libraries.
- Rich text editors.
- AI SDKs.
- Payment SDKs.
- Simulation engines.

An i18n library is acceptable because multilingual support is a Slice 1 requirement. Choose a small, mature React-compatible library with typed message keys, interpolation, pluralization support, lazy locale loading, and good test ergonomics.
