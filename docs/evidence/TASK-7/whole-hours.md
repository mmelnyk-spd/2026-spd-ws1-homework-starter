# Evidence — TASK-7 whole-hours

- Revision: `bbcb4bb5b028397df24ddca42bdd0d55dce4d241`
- Ran: 2026-12-03T11:14:11Z, macOS, Node 22
- Who ran it: Claude Code (claude-opus-4-6), driven by @mmelnyk-spd

## `npm test`

```text
> ws1-homework-starter@0.1.0 test
> vitest run


 RUN  v5.1.0 /Users/mmelnyk/projects/2026-spd-ws1-homework-starter


 Test Files  2 passed (2)
      Tests  16 passed (16)
   Start at  12:12:52
   Duration  202ms (tests 59%, import 23%, transform 10%, worker 8%)
```

Exit code: 0

## `npm run typecheck`

```text
> ws1-homework-starter@0.1.0 typecheck
> tsc --noEmit
```

Exit code: 0

## Test breakdown

| File | Tests | Coverage |
|------|-------|----------|
| `lib/tasks.test.ts` | 12 unit tests (validation, boundaries, state transitions) | `createTask`, `moveTask` logic |
| `app/api/tasks/route.test.ts` | 4 route tests (201/422 status codes via POST) | AC 2 — HTTP layer |

## Not verified

- No E2E or browser testing (API-only change, no UI).
- No load testing (validation is trivial compute).
