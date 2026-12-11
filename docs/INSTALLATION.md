# Installation and Running Guide

This guide covers a clean installation, local development, verification, production builds, and common recovery steps for Ledgerly.

## 1. Prerequisites

Install these tools before cloning the repository:

| Tool | Required version | Purpose |
| --- | --- | --- |
| Git | Current supported release | Source control |
| Node.js | 22 or newer | API, worker, web tooling, and tests |
| pnpm | 11.25.0 | Pinned workspace package manager |
| Docker-compatible runtime | Current supported release | Local Supabase services |
| Supabase CLI | Current stable release | Migrations and local/hosted Supabase management |

Docker Desktop is the recommended container runtime on Windows and Linux. OrbStack is also supported on macOS. The complete local Supabase stack needs substantial memory; allocate at least 7 GB to the container runtime when possible.

Confirm the core tools:

```bash
git --version
node --version
pnpm --version
docker --version
supabase --version
```

The repository pins pnpm in `package.json`. If pnpm is not installed, enable Corepack and activate the pinned version:

```bash
corepack enable
corepack prepare pnpm@11.25.0 --activate
```

### Installing the Supabase CLI

Use one of these approaches:

- Install the current CLI globally using an [officially supported method](https://supabase.com/docs/guides/local-development/cli/getting-started).
- Or install it in this repository as a development dependency:

```bash
pnpm add supabase --save-dev --allow-build=supabase
```

For a project-local installation, replace `supabase` in the commands below with `pnpm exec supabase`.

## 2. Clone and install

```bash
git clone <repository-url>
cd Trade_Journal
pnpm install --frozen-lockfile
```

Use `--frozen-lockfile` for normal onboarding and CI. It prevents an installation from silently changing dependency versions. When a maintainer deliberately changes `package.json`, run `pnpm install --no-frozen-lockfile` once and review the resulting `pnpm-lock.yaml` diff.

If pnpm asks whether it may build `esbuild`, approve only `esbuild`. The approved native build packages are recorded in `pnpm-workspace.yaml`.

## 3. Configure environment variables

Copy the example file without committing the result:

### PowerShell

```powershell
Copy-Item .env.example .env
```

### macOS or Linux

```bash
cp .env.example .env
```

Local defaults:

```dotenv
NODE_ENV=development
PORT=4000
LOG_LEVEL=info
VITE_API_URL=http://localhost:4000
VITE_SUPABASE_URL=http://127.0.0.1:54321
VITE_SUPABASE_ANON_KEY=<local publishable/anon key printed by supabase start>
```

Important security rules:

- Variables beginning with `VITE_` are compiled into the browser bundle. They are public.
- Only the Supabase project URL and publishable/anon key belong in `VITE_` variables.
- Never place a Supabase `service_role` key, database password, access token, broker token, or JWT signing secret in a `VITE_` variable.
- `.env` and environment-specific secret files are ignored by Git. Keep production secrets in the deployment platform's secret manager.

## 4. Start local Supabase

Start Docker Desktop or another compatible container runtime, then run from the repository root:

```bash
supabase start
```

This repository already contains `supabase/config.toml`; do **not** run `supabase init` again. On first start, the CLI downloads the required images and applies every migration in `supabase/migrations/`.

The configured local endpoints are:

| Service | URL or port |
| --- | --- |
| Supabase API | `http://127.0.0.1:54321` |
| PostgreSQL | `127.0.0.1:54322` |
| Supabase Studio | `http://127.0.0.1:54323` |
| React application | `http://localhost:5173` |
| Node API | `http://localhost:4000` |

The `supabase start` output includes the local publishable/anon key. Put it in `.env` as `VITE_SUPABASE_ANON_KEY`.

Never expose the local Supabase stack to the public internet. If developing on an untrusted network, follow Supabase's localhost-only Docker network guidance.

Useful commands:

```bash
supabase status       # Show local endpoints and keys
supabase stop         # Stop containers without deleting local data
supabase db reset     # Recreate the local DB and replay all migrations
```

`supabase db reset` is destructive to local data. It is the preferred way to verify that migrations can recreate a clean database.

## 5. Run the application

With local Supabase running, start the web app and API together:

```bash
pnpm dev
```

Open:

- Web UI: `http://localhost:5173`
- API health check: `http://localhost:4000/health`
- Supabase Studio: `http://127.0.0.1:54323`

Run individual processes when debugging:

```bash
pnpm dev:web
pnpm dev:api
pnpm dev:worker
```

The background worker is separate by design. Start it when working on imports, report recomputation, or other asynchronous jobs.

## 6. Verify the installation

Run the complete local quality gate:

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
supabase db reset
```

Expected results:

- TypeScript reports no errors.
- ESLint exits without warnings or errors.
- Unit and API contract tests pass.
- `apps/web/dist`, `apps/api/dist`, and `apps/worker/dist` are generated.
- Supabase recreates the database without migration failures.

Preview the production web build:

```bash
pnpm --filter @trade-journal/web preview
```

The preview server normally runs at `http://localhost:4173`.

## 7. Production-style processes

Build all applications:

```bash
pnpm build
```

Start the compiled backend processes in separate services:

```bash
pnpm --filter @trade-journal/api start
pnpm --filter @trade-journal/worker start
```

Deploy `apps/web/dist/` to a static host or CDN. Route the browser's `VITE_API_URL` to the public HTTPS URL of the Node API. API and worker deployments must use server-only environment variables supplied by the hosting platform.

## 8. Troubleshooting

### pnpm reports an outdated lockfile

Normal users should not bypass the error. Confirm that `package.json` and `pnpm-lock.yaml` came from the same commit. Maintainers intentionally changing dependencies may run:

```bash
pnpm install --no-frozen-lockfile
```

Review and commit the lockfile change.

### pnpm blocks a native build script

Review the package name before approving anything:

```bash
pnpm approve-builds
```

For the current project, only `esbuild` is expected. Do not approve an unfamiliar package without reviewing why it needs an install script.

### Port already in use

Stop the conflicting process or change the development port. Supabase ports are declared in `supabase/config.toml`; the API port comes from `PORT`; Vite defaults to 5173.

### Supabase containers fail health checks

1. Confirm the container runtime is running.
2. Confirm sufficient memory and disk space are available.
3. Run `supabase stop`, then `supabase start`.
4. Inspect container logs with the container runtime if a specific service remains unhealthy.

### Database schema does not match migrations

For local development, run:

```bash
supabase db reset
```

For hosted projects, do not guess or immediately run repair commands. Follow the migration-status procedure in [SUPABASE.md](SUPABASE.md).

### Browser cannot reach the API

Confirm `VITE_API_URL`, check `http://localhost:4000/health`, and verify that the API's CORS origin allows the web URL. Restart Vite after changing any `VITE_` variable because those values are loaded at startup/build time.

## 9. Recommended daily workflow

```bash
supabase start
pnpm dev
```

Before opening a pull request:

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
supabase db reset
git diff --check
```

Stop local infrastructure when finished:

```bash
supabase stop
```

