# Ledgerly Trade Journal

Ledgerly is an original, multi-device trade journal for importing executions, reviewing performance, documenting decisions, and building consistent trading habits.

## Architecture

- React 19 + TypeScript responsive PWA
- Node.js + Fastify business API
- Separate Node.js background worker
- Supabase PostgreSQL, Auth, private Storage, and RLS
- Shared runtime-validated contracts and pure financial domain packages

The accepted architecture and phased delivery plan live in [`.ai-architect/`](.ai-architect/).

## Getting started

```bash
pnpm install
pnpm dev
```

The web app runs at `http://localhost:5173` and the API at `http://localhost:4000`. Copy `.env.example` to `.env` before connecting a Supabase project.

For complete setup instructions, platform prerequisites, production builds, and troubleshooting, see [Installation and Running](docs/INSTALLATION.md). For local and hosted database workflows, RLS rules, migrations, Auth, Storage, and deployment safety, see the [Supabase Guide](docs/SUPABASE.md).

## Quality checks

```bash
pnpm typecheck
pnpm test
pnpm build
pnpm lint
```

## Current milestone

The repository contains the monorepo foundation, original responsive dashboard shell, API health contract, worker entrypoint, financial value-object foundation, and initial workspace/RLS migration. Trade ingestion and the immutable execution ledger are next.
