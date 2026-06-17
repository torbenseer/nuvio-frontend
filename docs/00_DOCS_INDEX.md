# Frontend Docs Index

This directory contains the planning and implementation documents for the first integrated Nuvio frontend slice.

Release gates are canonical in `../../backend/docs/14_RELEASE_ROADMAP.md`. The first frontend slice may start after the V1 API subset exists in backend routes and tests. F2 Integrated Alpha Candidate still requires real backend integration and B4 before Private Alpha readiness.

Read in this order:

1. `01_POST_MVP_FRONTEND_PLAN.md`: product-level frontend plan for Slice 1.
2. `04_API_CONTRACT_AND_BACKEND_GAPS.md`: integration risks and required backend endpoints.
3. `03_ARCHITECTURE_AND_STACK.md`: technical stack and architecture boundaries.
4. `05_AUTH_AND_SESSION.md`: Sanctum SPA authentication model.
5. `06_SCREEN_AND_STATE_SPECS.md`: screen-by-screen behavior and UI states.
6. `07_ACCESSIBILITY_AND_PRODUCT_GUARDRAILS.md`: accessibility and scope constraints.
7. `08_TEST_STRATEGY.md`: unit, component, MSW, and Playwright test plan.
8. `09_IMPLEMENTATION_TICKETS.md`: implementation order and acceptance criteria.
9. `10_INTERNATIONALIZATION_AND_LOCALE.md`: multilingual UI, native locale behavior, and language settings.
10. `11_UI_GUIDELINE.md`: concrete design system, UI principles, tokens, component rules, copy rules, and implementation priorities.
11. `02_FRONTEND_PLANNING_PROMPT.md`: reusable prompt that generated the initial planning pass.

## Current Position

The backend V1 API subset is real in routes and tests. This repository is still planning-only until a frontend implementation task is explicitly requested. Full B4 API hardening remains required before Private Alpha readiness.

## First Slice

The first frontend slice is:

`Login or pre-provisioned session -> Today -> Start Path if needed -> Task -> Feedback -> Review -> Progress summary`

Hard product constraints:

- Today shows at most three actions.
- Energy Mode is B4, not V1.
- No overloaded dashboards.
- Unsure and Skip are legitimate paths.
- Snooze is B4 where the backend supports it.
- Multilingual UI uses native browser/OS locale first and an explicit Settings override.
- Backend learning content and feedback for the first real slice are German; frontend app chrome is German and English.
- UI implementation must use the Nuvio design system and text rules from `11_UI_GUIDELINE.md`; avoid default template/dashboard styling and repeated generic copy.
- V1 playfulness comes from learning interaction and visible competence state. Completion States and Mastery Moments are B4; Skill-Map and interactive learning tasks are Later.
- No streaks, streak freezes, XP, badges, achievements, leaderboards, reward levels, catch-up flows, lost-progress states, backlog pressure, AI, simulations, payments, or custom task creation.
