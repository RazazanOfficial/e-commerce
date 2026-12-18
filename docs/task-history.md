# Significant task history

Use this log for milestones and evidence that a later chat would otherwise have to reconstruct. Link the PR or ADR when one exists. Record branch and base SHA, outcome, important paths, checks and the next step in a few bullets. Routine tasks can use their normal Git or PR record.

## Phase 01 · Discovery

- Inspected local `main` at `eeaa8b0` and cached `origin/main` at `6844f4f`. Mapped the storefront, Admin, Express, MongoDB and media storage. Identified startup, public response, Auth and Linux risks. Discovery was read-only.

## Phase 02 · Baseline recovery

- Fetched GitHub and fast-forwarded `main` from `eeaa8b0` to `6844f4f`. Preserved the untracked SEO guide. Phase 02 verification and unresolved blockers are in [status](status.md) and the [backlog](roadmap.md#backlog).
- MeriJ approved retaining MongoDB pending a Phase 06 benchmark. See [ADR 0001](decisions/0001-keep-mongodb-pending-benchmark.md).
- Recovered the Windows runtime on `fix/phase-02-runtime-baseline` from `7515bfd`. Fixed logo import casing and removed the build-time Google Fonts dependency, using the existing local Vazir and system fallbacks. Added an optional API bind host for loopback testing.
- Both lockfile installs, 60 Backend syntax checks, 8 Backend tests and the Frontend build passed. Lint reported 17 warnings and zero errors. Catalog, Auth and local media smoke checks passed, and the sample catalog and product detail rendered in the browser. The [restart instructions](development.md#restart-the-windows-phase-02-sandbox) use workspace fixtures. Linux verification moved to Phase 07.

## Phase 03 · Foundation

- Prepared the Foundation on `chore/ai-foundation` from `6844f4f`. It includes repo instructions, three agent definitions, scratch ignore rules, development and status docs, roadmap, ADR and independent-review protocol.

### Phase 03.1 · Foundation smoke test — Completed

- Recovered project context in a new Codex chat and invoked all three custom agents. `api-data` mapped the public catalog routes with source references. `storefront-admin` confirmed its runtime role in a standalone probe. The simple Frontend routing question was answered directly.
- `security-review` independently traced public list and detail responses. Static review found that stored `variants[].cost` and `related.adminOnlySimilarTags` can pass through the shared response formatter. Git status matched before and after. The reviewer followed its read-only assignment, which applies at the instruction level and inherits the parent sandbox. The test did not establish an independent sandbox.
- GitHub and Figma identity calls succeeded, and the in-app browser loaded and read a public HTTPS sample. Product Design is **UNVERIFIED** because installation and permission checks disagreed and no workflow was run. Defer the practical check to Phase 08. See [tool routing](engineering/tool-routing.md).

### Phase 03.2 · Foundation acceptance

- MeriJ accepted the smoke-test report, `AGENTS.md` and the three agent definitions. Recorded the pre-product runtime baseline requirement in `AGENTS.md`. Phase 02 runtime validation remains open.
- Foundation commit `75a72ae` was merged into `main` at `25f8283`. Local `main` and its tracking ref matched the merge at Phase 04.4 intake. MeriJ reported the push and the SEO guide was still untracked.

## Phase 04.4 · Adaptive multi-model review

- Branched `docs/adaptive-multi-model-review` from `25f8283`. Recorded the dedicated Claude Project, when to ask for review, the manual-transfer workflow and how to verify and classify findings in the [review protocol](engineering/multi-model-review.md).
- Traced public and admin product responses at the base revision. Five relevant backend files passed `node --check`. The Phase 02 runtime baseline and response-contract tests remain open. No product code was changed.
- Prepared the [Phase 04.5 packet](engineering/reviews/phase-04.5-public-product-response.md) for a source-based first pass and left submission to MeriJ.

## Phase 04.5 · Review validation and closure

- Validated Claude's manually supplied review on `docs/adaptive-multi-model-review` at `25f8283`. The [validation record](engineering/reviews/phase-04.5-validation.md) covers F1–F8, T1–T13, product decisions and the recommended public response boundary. Seven backend files passed syntax checks. HTTP behavior and Phase 02 runtime baseline remain open.
- Phase 04 manual workflow is complete and ready for Git integration by MeriJ. Codex access to Claude and automated browser submission remain **UNVERIFIED**.
