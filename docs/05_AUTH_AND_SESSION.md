# Auth And Session

Nuvio Slice 1 should use Laravel Sanctum cookie-based SPA authentication.

## Goals

- Keep auth owned by Laravel.
- Use browser cookies instead of local token storage.
- Support a separate frontend dev server.
- Redirect expired sessions back to Login.
- Avoid leaking auth implementation details into screen components.

## Required Backend Setup

The backend must provide and test:

- `GET /sanctum/csrf-cookie`
- `POST /login`
- `POST /logout`
- `GET /api/user`
- `PUT /api/user/preferences` in B4 if preference persistence is not pulled into the first frontend slice.

`GET /api/user` returns locale preferences such as `locale` and `timezone`.

The backend must configure:

- `SANCTUM_STATEFUL_DOMAINS`
- CORS with credentials.
- Session cookie settings for local and production frontend origins.
- CSRF cookie flow from the frontend origin.

## Frontend Request Rules

All API requests must use credentials:

```ts
credentials: "include"
```

Before login, call:

```text
GET /sanctum/csrf-cookie
```

Then submit credentials to:

```text
POST /login
```

After login, load:

```text
GET /api/user
```

Logout uses:

```text
POST /logout
```

Then clear local query cache and navigate to `/login`.

## Session Query

Use one current-session query:

- Key: `session.current`
- Endpoint: `GET /api/user`
- Retry: false for `401`
- Stale time: short but not zero; exact value can be chosen during implementation.

The protected app route should require this query. If it returns `401`, route to `/login`.

## Login Screen Behavior

The Login screen should:

- Render email and password fields.
- Request CSRF cookie before posting credentials.
- Disable submit while pending.
- Show friendly credential failure text without blame.
- Avoid marketing copy or large landing-page layout.
- Route to Today after a valid session is loaded.

## Logout Behavior

Logout should:

- Call `POST /logout`.
- Clear TanStack Query cache.
- Navigate to `/login`.
- Still clear local session state if the logout request returns `401`.

## Global Auth Error Handling

Any `401` from learner endpoints should:

- Clear session-related query data.
- Redirect to `/login`.
- Preserve no sensitive form data.

Do not redirect on `403`, `404`, `409`, or `422`; those belong to the current screen's error handling.

## Security Notes

- Do not store API tokens in localStorage or sessionStorage.
- Do not log credentials.
- Do not keep answer payloads in persistent browser storage.
- Do not render backend validation messages as raw HTML.
- Do not expose hidden answer schema fields if the backend accidentally sends them.

## Contract Notes

- `GET /api/user` returns the authenticated user plus `locale` and `timezone`.
- Does `POST /login` return user data, an empty response, or redirect-style status?
- Registration and password reset UI are out of scope for Slice 1, even if backend registration exists for API tests or local setup.
- Which local frontend origin should be configured in backend CORS and Sanctum stateful domains?
