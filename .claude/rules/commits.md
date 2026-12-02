<!-- owner: @mmelnyk-spd · why: CI trace gate rejects commits without trailers · review-by: 2027-05-25 -->

# Commit trailers

Every commit of a traced change ends with trailers (last paragraph, one per line):
- `Refs: <KEY>` — always, e.g. `Refs: TASK-7`. The branch is `<KEY>-<slug>`, the PR title starts with `<KEY>`.
- `Assisted-by: <tool> (<model>)` — when an agent wrote or changed any part of the commit; omit for human-only commits.
- `Evidence: docs/evidence/<KEY>/<slice>.md` — the file with commands, outputs, exit codes and the SHA they ran on.
