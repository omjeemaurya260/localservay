# Security Status

## Current audit

`npm audit --omit=dev` reports two moderate React Router advisories affecting the current React Router 6 dependency range:

- GHSA-wrjc-x8rr-h8h6: open redirect via backslash handling.
- GHSA-337j-9hxr-rhxg: constructor injection in SSR error deserialization.

The application is a Vite client-side SPA and does not use React Router server-side hydration. Navigation targets are local application routes, and user-controlled redirect URLs are not accepted.

## Dependency decision

`npm audit fix --force` was not run because npm proposes React Router 7.18.4, a major migration. The current app remains on React Router 6 until its route and future-flag migration is tested separately.

The unused `uuid` runtime dependency was removed without a breaking change.

## Operational mitigations

- Keep authentication tokens in the existing controlled client storage path and reject invalid JWTs server-side.
- Keep report creation authenticated and rate-limited.
- Do not expose exact reporter identity or sensitive locations publicly.
- Run `npm audit --omit=dev` before production deployment.
- Pin and review dependency updates through the lockfile.

## Upgrade plan

1. Add React Router 7 in a dedicated branch.
2. Run route, auth redirect, browser, and production-build regression tests.
3. Enable React Router future flags where appropriate.
4. Re-run the complete API and browser validation suite before merging.
