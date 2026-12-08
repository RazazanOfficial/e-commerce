# Significant task history

Use this log for milestones and evidence that a later chat would otherwise have to reconstruct. Link the PR or ADR when one exists. Record branch and base SHA, outcome, important paths, checks and the next step in a few bullets. Routine tasks can use their normal Git or PR record.

## Phase 01 · Discovery

- Inspected local `main` at `eeaa8b0` and cached `origin/main` at `6844f4f`. Mapped the storefront, Admin, Express, MongoDB and media storage. Identified startup, public response, Auth and Linux risks. Discovery was read-only.

## Phase 02 · Baseline recovery

- Fetched GitHub and fast-forwarded `main` from `eeaa8b0` to `6844f4f`. Preserved the untracked SEO guide. Phase 02 verification and unresolved blockers are in [status](status.md) and the [backlog](roadmap.md#backlog).
- MeriJ approved retaining MongoDB pending a Phase 06 benchmark. See [ADR 0001](decisions/0001-keep-mongodb-pending-benchmark.md).

## Phase 03 · Foundation

- Prepared the Foundation on `chore/ai-foundation` from `6844f4f`. It includes repo instructions, three agent definitions, scratch ignore rules, development and status docs, roadmap, ADR and independent-review protocol.

### Phase 03.1 · Foundation smoke test — Completed

- Recovered project context in a new Codex chat and invoked all three custom agents. `api-data` mapped the public catalog routes with source references. `storefront-admin` confirmed its runtime role in a standalone probe. The simple Frontend routing question was answered directly.
- `security-review` independently traced public list and detail responses. Static review found that stored `variants[].cost` and `related.adminOnlySimilarTags` can pass through the shared response formatter. Git status matched before and after. The reviewer followed its read-only assignment, which applies at the instruction level and inherits the parent sandbox. The test did not establish an independent sandbox.
- GitHub and Figma identity calls succeeded, and the in-app browser loaded and read a public HTTPS sample. Product Design is **UNVERIFIED** because installation and permission checks disagreed and no workflow was run. Defer the practical check to Phase 08. See [tool routing](engineering/tool-routing.md).

### Phase 03.2 · Foundation acceptance

- MeriJ accepted the smoke-test report, `AGENTS.md` and the three agent definitions. Recorded the pre-product runtime baseline requirement in `AGENTS.md`. Phase 02 runtime validation remains open.
- Git integration is pending on `chore/ai-foundation`, based on `6844f4f`. MeriJ runs the Git integration commands and keeps the untracked SEO guide out of the commit. Phase 04 activates the external reviewer separately.
