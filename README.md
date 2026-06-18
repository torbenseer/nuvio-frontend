# Nuvio Frontend

Frontend repository for Nuvio.

Status: first integrated frontend slice implemented against the real backend V1/B4 API contracts. The app uses Vite, React, TypeScript, TanStack Router, TanStack Query, Zod, React Hook Form, Tailwind CSS, Vitest, MSW, and Playwright.

Implemented slice:

`Sanctum login -> Today -> Start Path when needed -> Task -> Feedback -> Review -> compact Progress Summary -> Settings locale/timezone`

The implementation keeps Slice 1 narrow: no dashboards, Skill-Map, AI, simulations, payments, custom tasks, XP, badges, achievements, streaks, reward levels, catch-up pressure, shame copy, or backlog pressure.

## Local Preview

MSW-backed frontend preview:

```bash
VITE_ENABLE_MSW=true VITE_API_BASE_URL=http://localhost:8000 npm run dev -- --host 127.0.0.1 --port 5174
```

Open `http://127.0.0.1:5174/login`.

MSW login:

- Email: `ada@example.com`
- Password: `secret`

Real backend preview:

```bash
cd ../backend
php artisan serve --host=127.0.0.1 --port=8000
```

```bash
cd ../frontend
VITE_API_BASE_URL=http://127.0.0.1:8000 npm run dev -- --host 127.0.0.1 --port 5174
```

Seed login when the backend SQLite database is seeded:

- Email: `test@example.com`
- Password: `password`

## Checks

```bash
npm run lint
npm run test:run
npm run build
npm run e2e
npm run e2e:real-backend
```

Planning artifacts:

- [Docs Index](docs/00_DOCS_INDEX.md)
- [Post-MVP Frontend Plan](docs/01_POST_MVP_FRONTEND_PLAN.md)
- [Frontend Planning Prompt](docs/02_FRONTEND_PLANNING_PROMPT.md)
- [Architecture And Stack](docs/03_ARCHITECTURE_AND_STACK.md)
- [API Contract And Backend Gaps](docs/04_API_CONTRACT_AND_BACKEND_GAPS.md)
- [Auth And Session](docs/05_AUTH_AND_SESSION.md)
- [Screen And State Specs](docs/06_SCREEN_AND_STATE_SPECS.md)
- [Accessibility And Product Guardrails](docs/07_ACCESSIBILITY_AND_PRODUCT_GUARDRAILS.md)
- [Test Strategy](docs/08_TEST_STRATEGY.md)
- [Implementation Tickets](docs/09_IMPLEMENTATION_TICKETS.md)
- [Internationalization And Locale](docs/10_INTERNATIONALIZATION_AND_LOCALE.md)
- [UI Guideline And Design System](docs/11_UI_GUIDELINE.md)

Expected inputs for future planning:

- Backend API contracts from `backend/docs/05_API_SPEC.md`, which is canonical for route names and response shapes.
- Backend release gates from `backend/docs/14_RELEASE_ROADMAP.md`.
- Backend domain language from `backend/CONTEXT.md`.
- UX flows from `backend/docs/03_UX_FLOWS.md`.
- MVP boundaries from `backend/docs/02_MVP_SCOPE.md`.
