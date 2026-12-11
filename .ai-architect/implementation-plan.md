# Architecture-Driven Implementation Plan

## Accepted decisions

- ADR-001 accepts a TypeScript modular monolith with React PWA, Node API, Node worker, ports and adapters, and Supabase infrastructure.
- Architecture contract revision 1 governs module ownership, dependencies, data access, and quality gates.

## Milestones

### 0. Product evidence and foundation

Outcome: create the monorepo, original design system, deployment skeleton, CI, environment validation, and `docs/parity/` evidence ledger.

Scope: `apps/web`, `apps/api`, `apps/worker`, shared packages, Supabase local configuration, lint/type/test/build pipelines.

Constraints: do not claim exhaustive TradeZella parity; classify every reconstructed behavior as observed, inferred, or unknown. Enforce package dependency rules from ADR-001.

Verification: clean install, typecheck, unit tests, production builds, dependency-boundary test, and parity-ledger schema check pass in CI.

### 1. Identity, tenancy, and data authority

Outcome: implement authentication, workspaces, memberships, device sessions, and default-deny RLS.

Scope: `identity-tenancy`, API authorization middleware, Supabase migrations and policy tests.

Constraints: ordinary user requests use verified user context; service-role credentials are restricted to isolated worker/admin paths. Node and RLS both enforce authorization.

Verification: cross-tenant tests cover all tables, views, RPCs, realtime publications, and storage policies; session revocation and role matrices pass.

### 2. Execution ledger and imports

Outcome: implement accounts, immutable executions, trade reconstruction, manual entry, CSV ingestion, import history, deduplication, and correction audit events.

Scope: `execution-ledger`, `ingestion`, broker adapter contracts, worker job lifecycle, private quarantine storage.

Constraints: preserve source digests and row lineage; use decimal/integer values; import handlers are idempotent; untrusted files are streamed, bounded, and validated.

Verification: golden fixtures cover partial fills, long/short scaling, fees, timezones, duplicates, failures, retries, and repeated imports.

### 3. Journal workflow

Outcome: deliver dashboard navigation, Day/Week/All trade views, trade detail, notes, attachments, tags, strategies, playbook rules, and progress tracking.

Scope: `journal`, React feature slices, responsive layouts, private storage signed flows.

Constraints: journal annotations do not rewrite source executions; accessibility and keyboard navigation are required; URLs preserve filters and date/account selection.

Verification: component tests and Playwright flows cover import-to-review, edit synchronization across sessions, attachment access, and mobile/desktop layouts.

### 4. Analytics and reports

Outcome: implement canonical P&L, win rate, expectancy, profit factor, drawdown, calendar, tag, strategy, and daily aggregates.

Scope: pure versioned calculation engine, indexed read models, dashboards, reports, recomputation jobs.

Constraints: analytics is read-only over ledger facts; every displayed metric maps to one formula and calculation version.

Verification: property tests and golden datasets prove invariants; dashboard, trade views, and reports agree for identical filters; representative queries meet documented latency budgets.

### 5. Integrations and advanced modules

Outcome: add prioritized broker sync, replay/backtesting, scoped mentor access, contextual AI, and prop-firm tracking as separately testable modules.

Dependencies: milestones 1-4 and answers to the relevant unresolved contract questions.

Constraints: market-data licensing is verified; mentor grants are explicit and revocable; AI receives minimized authorized context and cannot mutate ledger facts.

Verification: adapter contract tests, authorization tests, deterministic replay fixtures, AI prompt-injection and tenant-leakage evaluations, and audit-event coverage pass.

## Cross-cutting constraints

- Publish runtime-validated OpenAPI contracts and generated client types; never share database row types as domain contracts.
- Use structured redacted logs, request/workspace/job correlation, traces, metrics, and immutable audit events.
- Maintain separate development, staging, and production Supabase projects with reviewed forward migrations and tested recovery procedures.
- Test unit/domain invariants, adapter fixtures, database/RLS integration, API contracts, React components, and a small set of end-to-end critical journeys.
- Extract a service only after measured scaling, security isolation, deployment cadence, or team ownership demonstrates the need.

## Explicit non-goals

- Live brokerage or autonomous trade execution.
- Full offline mutation and multi-master conflict resolution in the initial release.
- Microservices, Kafka, or an independent analytics warehouse before measured need.
- Exact copying of proprietary source code, branding, assets, or undocumented APIs.

## Unresolved questions

- Q-001 affects milestone 2 broker adapters but does not block manual entry and a canonical CSV adapter.
- Q-002 affects milestone 2 asset-class breadth; implementation should begin with a documented first asset class after selection.
- Q-003 blocks the market-data portion of milestone 5 but not the core journal.
