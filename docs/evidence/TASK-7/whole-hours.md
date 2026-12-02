# Evidence — TASK-7 whole-hours

- Revision: `bbcb4bb`
- Ran: 2026-12-02 19:34 UTC, macOS, Node 22
- Who ran it: Claude Code (claude-opus-4-6), driven by @mmelnyk-spd

## `npm test`

```text
> ws1-homework-starter@0.1.0 test
> vitest run


 RUN  v5.1.0 /Users/mmelnyk/projects/2026-spd-ws1-homework-starter


 Test Files  1 passed (1)
      Tests  12 passed (12)
   Start at  19:34:58
   Duration  150ms (tests 50%, import 26%, transform 15%, worker 10%)
```

Exit code: 0

## `npm run typecheck`

```text
> ws1-homework-starter@0.1.0 typecheck
> tsc --noEmit
```

Exit code: 0

## Not verified

- No E2E or browser testing (API-only change, no UI).
- No load testing (validation is trivial compute).
