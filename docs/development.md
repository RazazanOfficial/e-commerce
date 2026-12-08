# Development and verification

Use the repository’s separate npm manifests and lockfiles for [Frontend](../frontend/package.json) and [Backend](../backend/package.json). The Mongoose lockfile requires Node `>=20.19.0`, and Node `24.13.0` met the recorded engine requirements during Phase 02. Use the package-specific `.env.example` files for variable names and provide synthetic, isolated settings.

## Commands

| Scope | Commands from its directory |
| --- | --- |
| Backend | `npm run dev` for local development, `npm run check` for syntax and `node:test`, `npm start` for the standalone server. |
| Frontend | `npm run dev`, `npm run lint -- --ext .jsx` to include JSX with the current config, `npm run build`, and `npm start` for the built application. |

The runtime baseline needs an approved clean dependency install with `npm ci` in each package and access to an isolated Linux environment. Start with test and lint, then build and run smoke checks for catalog, Auth and media using synthetic fixtures. Track the known migration-script gap in the [backlog](roadmap.md#backlog). Use product-specific validation only when authorized.

## Handoff

Report branch, base SHA, changed areas, exact checks and outcomes, remaining risks, and a short manual test path. Keep reproducible decisions or handoffs in the relevant ADR or task-history entry. Before handing off docs or config, check links, syntax, whitespace, ignored scratch paths and the final Git diff.
