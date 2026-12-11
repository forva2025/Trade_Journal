---
schema_version: 1.0.0
revision: 1
decision:
  id: ADR-001
  title: Use a modular monolith for the trade journal
  status: accepted
  context: The greenfield product has a broad and interdependent feature surface, but no measured scaling or team-ownership need justifies distributed services. Financial calculations, imports, tenant authorization, and auditability require strong boundaries and transactional consistency.
  drivers:
    - Deliver the core journal safely without premature distributed-system complexity.
    - Keep financial calculations and import provenance deterministic and testable.
    - Support future extraction of workloads only when operational evidence justifies it.
    - Enforce tenant isolation across web, API, worker, database, and storage boundaries.
  considered_option_ids:
    - OPT-001
    - OPT-002
    - OPT-003
    - OPT-004
  selected_option_id: OPT-001
  decision: Adopt a TypeScript modular monolith in one monorepo, comprising a React PWA, a Node.js business API, a separate Node.js worker process, shared domain and contract packages, and Supabase infrastructure. Organize business capabilities as modules with explicit public interfaces and keep external providers behind adapters.
  positive_consequences:
    - Core ledger changes and derived state can use local transactions and consistent domain rules.
    - One deployment architecture and shared contracts reduce delivery and operational overhead.
    - Module interfaces preserve a path to later service extraction.
  negative_consequences:
    - Dependency boundaries require automated enforcement and review.
    - API and worker deployments still coordinate through a shared schema and release process.
    - Independently scaling one module may eventually require extraction.
  assumptions:
    - One team initially owns most product modules.
    - A responsive online-first PWA satisfies the initial multi-device requirement.
    - Initial workloads fit a shared PostgreSQL database and a durable PostgreSQL-backed job mechanism.
  validation_criteria:
    - Dependency checks prevent domain modules from importing infrastructure adapters directly.
    - Cross-tenant RLS and API authorization tests pass for every exposed table, view, RPC, and storage policy.
    - Import replays are idempotent and financial golden fixtures produce versioned reproducible metrics.
    - Web, API, and worker can be deployed independently while sharing versioned contracts.
  supersedes: []
---

# ADR-001: Use a modular monolith for the trade journal

The accepted choice is **OPT-001, Modular Monolith**. OPT-002 was Vertical Slice Architecture, OPT-003 was Layered Architecture, and OPT-004 was Service-Oriented Architecture.

The product will use a TypeScript monorepo containing a React PWA, a Node.js business API, and a separate Node.js worker. Business capabilities remain modules with explicit interfaces; Supabase supplies PostgreSQL, authentication, private storage, and narrowly scoped realtime infrastructure. External brokers, market data, AI, email, and storage are accessed through adapters.

This choice favors transactional correctness and delivery speed while preserving extraction seams. It accepts the need for strict dependency checks, versioned contracts, tenant-isolation tests, and disciplined ownership of the shared database.
