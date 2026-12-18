# Development and verification

Use the repository’s separate npm manifests and lockfiles for [Frontend](../frontend/package.json) and [Backend](../backend/package.json). The Mongoose lockfile requires Node `>=20.19.0`, and Node `24.13.0` met the recorded engine requirements during Phase 02. Use the package-specific `.env.example` files for variable names and provide synthetic, isolated settings.

## Commands

| Scope | Commands from its directory |
| --- | --- |
| Backend | `npm run dev` for local development, `npm run check` for syntax and `node:test`, `npm start` for the standalone server. |
| Frontend | `npm run dev`, `npm run lint -- --ext .jsx` to include JSX with the current config, `npm run build`, and `npm start` for the built application. |

Use `npm ci` in each package to reproduce the lockfiles. Start with test and lint, then build and run smoke checks for catalog, Auth and media using synthetic fixtures. Windows verification is sufficient to start development locally. The case-sensitive Linux build and runtime checks are tracked in the [backlog](roadmap.md#backlog).

## Restart the Windows Phase 02 sandbox

The recovery checkout has a fixture launcher under ignored `.agent-work/phase-02/`. It generates local JWT and OTP signing keys, seeds a sample product and account, and runs the API on `127.0.0.1:9999` and an in-memory object-storage stub on `127.0.0.1:39028`. Existing project `.env` files can stay in place. The Backend launcher runs from the scratch directory and the Frontend commands below explicitly set the URLs.

Run each block in a separate PowerShell terminal from the repository root, and wait for each service to start before starting the next one. Use the existing service if a sandbox process is already listening on its listed port.

```powershell
$data = New-Item -ItemType Directory -Force .agent-work/phase-02/mongo
& 'C:/Program Files/MongoDB/Server/8.2/bin/mongod.exe' --bind_ip 127.0.0.1 --port 37028 --dbpath $data.FullName
```

```powershell
node .agent-work/phase-02/local.cjs
```

```powershell
Set-Location frontend
$env:NEXT_PUBLIC_BACKEND_URL = 'http://127.0.0.1:9999'
$env:NEXT_PUBLIC_SITE_URL = 'http://127.0.0.1:3000'
npm.cmd run dev -- --hostname 127.0.0.1 --port 3000
```

Open [the local catalog](http://127.0.0.1:3000/products). From the repository root, `node .agent-work/phase-02/smoke.cjs` exercises the fixture API. For a fresh checkout, use the package `.env.example` files as reference for configuring your own isolated MongoDB and storage endpoints. Set `HOST=127.0.0.1` for the API.

## Handoff

Report branch, base SHA, changed areas, exact checks and outcomes, remaining risks, and a short manual test path. Keep reproducible decisions or handoffs in the relevant ADR or task-history entry. Before handing off docs or config, check links, syntax, whitespace, ignored scratch paths and the final Git diff.
