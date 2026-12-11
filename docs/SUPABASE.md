# Supabase Development and Deployment Guide

Supabase provides PostgreSQL, Auth, private Storage, and narrowly scoped realtime infrastructure for Ledgerly. The Node API remains the business-policy boundary; Supabase does not replace domain validation or server-side authorization.

## Source-of-truth rules

1. `supabase/migrations/` is the source of truth for the database schema.
2. `supabase/config.toml` is the source of truth for local service configuration.
3. Never make untracked schema changes directly in a hosted project's SQL Editor or Table Editor.
4. Every tenant-owned table must contain a workspace identifier and have default-deny Row Level Security.
5. Authorization is enforced twice: first by the Node API, then by Supabase RLS.
6. The browser never receives the service-role key or database credentials.

These rules prevent drift between local, staging, and production environments.

## Local development

Start the local stack:

```bash
supabase start
```

The first migration creates profiles, workspaces, memberships, audit events, tenant helper functions, RLS policies, and the private `journal-attachments` bucket.

After changing or adding a migration, rebuild the local database from scratch:

```bash
supabase db reset
```

Use Studio at `http://127.0.0.1:54323` for local inspection. Dashboard experiments are acceptable only against the local database and must be captured as migration files before they are committed.

## Creating a migration

Create a timestamped migration:

```bash
supabase migration new descriptive_change_name
```

Edit the generated SQL file under `supabase/migrations/`, then test it:

```bash
supabase db reset
```

Migration requirements:

- Prefer forward-only, additive changes.
- Use explicit schemas such as `public.table_name`.
- Add indexes for foreign keys and frequent workspace/time filters.
- Enable RLS immediately on every exposed table.
- Add positive and negative authorization tests, especially cross-workspace tests.
- Pin `search_path` on `security definer` functions and grant execution only to required roles.
- Keep raw financial executions immutable; represent corrections with revisions or audit records.
- Do not put secrets or production data in migrations or seed files.

If a change was prototyped in local Studio, generate and review a diff:

```bash
supabase db diff -f descriptive_change_name
supabase db reset
```

Generated SQL must be reviewed; a successful diff does not prove that permissions, RLS, or destructive operations are correct.

## Generating database types

When application code begins consuming database rows, generate TypeScript declarations from the local schema:

```bash
supabase gen types --lang typescript > packages/contracts/src/database.generated.ts
```

Generated database types describe persistence only. Do not expose them directly as API or domain contracts. API schemas remain explicitly validated through the contracts package.

## Creating a hosted Supabase project

1. Create separate Supabase projects for development/staging and production.
2. Choose a region near the API deployment and primary users.
3. Store the database password in a password manager or deployment secret manager.
4. Configure the hosted Auth site URL and allowed redirect URLs for the deployed web application.
5. Keep production data out of development and preview environments.

Authenticate and link the repository:

```bash
supabase login
supabase link --project-ref <project-ref>
```

Linking writes local metadata but does not apply migrations. Confirm the intended target before any remote command.

## First hosted deployment

Compare migration history:

```bash
supabase migration list --remote
```

Preview/review the pending migration files in Git, then apply them:

```bash
supabase db push --remote
```

Remote changes require deliberate confirmation. In non-interactive CI, use `--yes --remote` only in a protected deployment job after review:

```bash
supabase db push --yes --remote
```

Do not use `supabase db reset --remote` against production. It drops and rebuilds the remote schema and is appropriate only for explicitly disposable development or staging projects.

## Hosted environment variables

Obtain the project URL and publishable/anon key from the Supabase dashboard. Configure the web build:

```dotenv
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<publishable-or-anon-key>
VITE_API_URL=https://api.example.com
```

Server-only credentials belong only in API/worker secret storage. Recommended separation:

| Credential | Web | API | Worker |
| --- | --- | --- | --- |
| Project URL | Yes | Yes | Yes |
| Publishable/anon key | Yes | When using user JWT + RLS | When specifically required |
| Service-role key | Never | Exceptional admin path only | Least-privilege isolated jobs only |
| Database password | Never | Prefer pooled server connection secret | Migration/controlled worker use only |
| CLI access token | Never | Never at runtime | CI deployment job only |

Ordinary user requests should retain the verified user's JWT so RLS remains active. A service-role client bypasses RLS and must not be used as a shortcut for normal API traffic.

## Auth configuration

For each environment:

- Set the Site URL to the environment's canonical HTTPS web URL.
- Allow only required callback URLs.
- Keep localhost callbacks in local/development configuration, not production.
- Use short-lived access tokens and secure refresh-token handling.
- Require reauthentication for sensitive operations such as exports, broker linking, credential changes, and mentor grants.
- Verify redirect behavior before enabling third-party OAuth providers.

The local callback URLs are declared in `supabase/config.toml`.

## Storage guidance

The `journal-attachments` bucket is private. Object paths must begin with the owning workspace UUID. All upload and download flows should use authorization checks and short-lived signed URLs.

Before enabling uploads:

- Add insert, update, and delete policies scoped to workspace roles.
- Enforce file-size and count limits.
- Validate file signatures rather than trusting extensions or MIME headers.
- Quarantine and scan untrusted attachments before promotion.
- Prevent executable content from being rendered inline.
- Record attachment creation, access, and deletion in audit events where required.

## RLS review checklist

For every new table, view, function, RPC, realtime publication, or storage policy:

- Is RLS enabled and default-deny?
- Is workspace membership derived from `auth.uid()` rather than client-supplied identity?
- Can a user from workspace A read or mutate workspace B?
- Are owner/admin/editor/viewer/mentor permissions explicitly tested?
- Does a `security definer` function set an empty or pinned `search_path`?
- Are broad grants revoked before narrow grants are added?
- Does a view preserve tenant keys and use the intended invoker security model?
- Are service-role operations isolated, audited, and independently tenant-checked?

## Team migration workflow

1. Create migrations on feature branches.
2. Run `supabase db reset` locally.
3. Commit migration files with the application change.
4. After pulling another migration, reset locally again.
5. Coordinate or automate a single remote deployment after merge.

Never edit an already-deployed migration. Add a new migration that moves the schema forward.

## Diagnosing migration drift

Start with a read-only comparison:

```bash
supabase migration list --remote
```

If someone changed the hosted schema directly, capture and review it:

```bash
supabase db pull --remote
```

`supabase migration repair` changes migration-history metadata only; it does not apply or undo schema SQL. Use it only after confirming the real schema state, documenting the cause, and reviewing the exact migration timestamp and status.

## Backups and recovery

- Enable the Supabase backup/PITR level appropriate for the production plan.
- Define recovery point and recovery time objectives before launch.
- Test restores into an isolated project; the existence of a backup is not proof it can be restored.
- Back up configuration, migration history, broker mappings, and required audit data.
- Keep private Storage retention and deletion behavior consistent with database records.
- Record restore exercises and remediation steps in an operational runbook.

## CI/CD baseline

A protected migration job should:

1. Install the pinned Node and pnpm versions.
2. Install dependencies with `pnpm install --frozen-lockfile`.
3. Start local Supabase and run `supabase db reset`.
4. Run type, lint, test, and build checks.
5. Authenticate with short-lived/protected CI secrets.
6. Run `supabase migration list --remote` for visibility.
7. Apply `supabase db push --yes --remote` only from the protected deployment branch.

Use `SUPABASE_ACCESS_TOKEN` and `SUPABASE_DB_PASSWORD` only in the protected deployment environment. Never print them, place them in job payloads, or expose them to pull requests from untrusted forks.

## Official references

- [Local Development and CLI](https://supabase.com/docs/guides/local-development)
- [Supabase CLI getting started](https://supabase.com/docs/guides/local-development/cli/getting-started)
- [Local development workflow](https://supabase.com/docs/guides/local-development/cli-workflows)
- [Deploying database migrations](https://supabase.com/docs/guides/deployment/database-migrations)
- [Local and hosted command targeting](https://supabase.com/docs/guides/local-development/local-and-hosted-projects)

