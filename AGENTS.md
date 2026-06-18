# Frontend Agent Guide

This repository now contains the first integrated Nuvio frontend slice against the real backend V1/B4 API contracts.

- Repository: `https://github.com/torbenseer/nuvio-frontend`
- Parent coordination repo: `https://github.com/torbenseer/nuvio`
- Backend sibling repo: `https://github.com/torbenseer/nuvio-backend`

- Application code is allowed when it stays aligned to the real backend contracts and the narrow Slice 1 scope.
- Treat `../backend/docs/05_API_SPEC.md` as the canonical API contract.
- Treat `../backend/CONTEXT.md` as the canonical domain glossary.
- Use `docs/00_DOCS_INDEX.md` as the frontend documentation entry point.
- Keep Slice 1 focused on Login, Today, Start Path, Task, Review, Feedback, Progress Summary, and narrow Settings.
- Follow `docs/11_UI_GUIDELINE.md` for design tokens, component style, and product copy.
- Keep UI copy friendly, motivating, concrete, and free of pressure mechanics.
- Use MSW for frontend contract/UI tests and `npm run e2e:real-backend` for the explicit local real-backend smoke.

## Issue Handling

If an error, UX gap, accessibility problem, copy problem, backend-contract mismatch, or test gap appears:

1. Fix it directly if the change is small, local, and safe.
2. If it cannot be solved immediately, create or draft an Issue for `torbenseer/nuvio-frontend`.
3. If the root cause is a backend contract or API behavior, also reference the needed backend Issue in `torbenseer/nuvio-backend`.
4. Include reproduction steps, expected behavior, actual behavior, affected screen/state, affected files, and screenshots or logs when available.
5. If GitHub issue creation is unavailable, include a ready-to-file issue draft in the final response.

Do not leave unresolved frontend problems only as inline comments or private notes.

## Commit Discipline

- Make meaningful frontend commits during the work, not only at the end.
- Keep commits small and reviewable: one screen, component group, test slice, or documentation update per commit.
- Do not commit backend or root files from this repo.
- Do not stage unrelated user changes.
- Before committing, run the relevant frontend checks when available. If the repo is still planning-only and has no test command, say that explicitly.
- Use clear commit messages, for example `docs: define ui design system`, `feat: add today action list`, or `test: cover task validation states`.
- If frontend work depends on backend changes, commit the frontend side only after the dependency is documented or implemented.
