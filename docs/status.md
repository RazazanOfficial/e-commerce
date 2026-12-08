# Current project status

- Baseline `main` and `origin/main` were verified at `6844f4fe514d6957336f2471d13c351972c2360d`.
- Current task branch is `chore/ai-foundation`, based on that SHA. Phase 03.1 is complete and MeriJ accepted the Foundation smoke-test report, `AGENTS.md` and all three agent definitions in Phase 03.2. Git integration is pending.
- Phase 03.1 recovered project context and invoked all three custom agents in a new Codex chat. `api-data` returned a read-only route map with source references, `storefront-admin` confirmed its assigned role, and `security-review` independently reviewed public product response fields. The simple Frontend question was answered directly. Git status matched before and after the test.
- The `security-review` read-only assignment was confirmed at the instruction level. It inherits the parent sandbox. This test did not establish an independent read-only sandbox.
- GitHub and Figma identity checks and browser navigation to a public sample page succeeded. Product Design remains **UNVERIFIED**. Its practical check is deferred to Phase 08 (UX Audit & Design System).
- Phase 02 runtime baseline validation remains open and is required before product changes. Windows Node `24.13.0` satisfies the lockfiles. Phase 02 passed 63 syntax checks and five backend tests. The product-content test file could not load AWS SDK v3. Lint with the installed toolchain and explicit JSX coverage found 17 warnings and zero errors across 66 files. Linux build, full tests and runtime smoke tests are pending.
- The local SEO guide belongs to MeriJ and is outside the Foundation task. Leave it out of all Foundation stage commands.
- Next, MeriJ integrates the Foundation branch into `main`. Phase 04 is the next planned phase. The prerequisites for product work are listed in the [roadmap and backlog](roadmap.md).

In a new chat, start here and check actual Git status. Read [development](development.md) for verification or [tool routing](engineering/tool-routing.md) for agent and plugin checks. Load [architecture](architecture.md), [ADRs](decisions/) and [task history](task-history.md) when their context is relevant.
