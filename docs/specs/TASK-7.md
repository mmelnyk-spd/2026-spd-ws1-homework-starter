# Spec — TASK-7: Estimates in whole hours

## Summary

Validate `estimateHours` in `POST /api/tasks` so only whole numbers 1–40 are accepted. Return HTTP 422 with message `estimateHours must be a whole number 1..40` for anything else. Omitting the field remains valid (stored as `null`).

## Acceptance criteria

1. `1` and `40` accepted (boundary values).
2. `0`, `41`, `1.5`, `"3"`, `"abc"` rejected with 422 and the exact message above.
3. `POST /api/tasks` returns 201 for accepted estimate, 422 for rejected.
4. Task without `estimateHours` created with `estimateHours: null`.
5. Every case in (1)–(2) has a unit test in `lib/tasks.test.ts`.

## Behaviour

```
POST /api/tasks  { title: "Demo", estimateHours: 1.5 }
→ 422 { error: "estimateHours must be a whole number 1..40" }

POST /api/tasks  { title: "Demo", estimateHours: 8 }
→ 201 { id: ..., title: "Demo", estimateHours: 8, ... }

POST /api/tasks  { title: "Demo" }
→ 201 { id: ..., title: "Demo", estimateHours: null, ... }
```

## Test list

| Input | Expected status | Expected result |
|-------|----------------|-----------------|
| `estimateHours: 1` | 201 | created |
| `estimateHours: 40` | 201 | created |
| `estimateHours: 0` | 422 | error message |
| `estimateHours: 41` | 422 | error message |
| `estimateHours: 1.5` | 422 | error message |
| `estimateHours: "3"` | 422 | error message |
| `estimateHours: "abc"` | 422 | error message |
| omitted | 201 | `estimateHours: null` |

## Non-goals

- No database migration (column constraint unchanged).
- No UI changes.
- No changes to title validation or status transitions.

## Decisions

- Validation happens in `createTask` (`lib/tasks.ts`), before database insert. The route handler catches the thrown `RuleViolation` and maps it to HTTP 422.
- String numbers like `"3"` are rejected (not coerced) — the ticket explicitly lists `"3"` as rejected.
- `null`, `NaN`, `Infinity`, and `2.0` (float that equals integer): `null`/omitted is allowed (stored as `null`); `NaN` and `Infinity` fail `typeof === 'number'` or `Number.isInteger` and are rejected; `2.0` passes `Number.isInteger(2.0) === true` and is accepted as `2`.
- The error message is exact: `estimateHours must be a whole number 1..40` (matches ticket).

## Spec author

Drafted by Claude Opus 4.6, approved by @mmelnyk-spd.
