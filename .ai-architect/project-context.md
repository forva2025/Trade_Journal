# Project Context

## Product goal

Build an original, multi-device trading journal inspired by publicly observable TradeZella workflows. The product will use a React and TypeScript responsive PWA, a Node.js and TypeScript backend, and Supabase for PostgreSQL, authentication, private object storage, and narrowly scoped realtime updates.

## Evidence boundary

- The repository contained only `README.md` and `LICENSE` when architecture work began.
- Public product and help pages establish accounts and imports, trade and execution review, notes, tags, strategies, analytics, reports, progress tracking, replay, backtesting, mentorship, AI assistance, and prop-firm tracking.
- No authenticated runtime capture, network trace, source artifact, or proprietary implementation was supplied. Feature parity must therefore be tracked as observed, inferred, or unknown in `docs/parity/` during implementation.

## Primary quality attributes

1. Financial correctness and reproducibility of executions, reconstructed trades, fees, and metrics.
2. Tenant isolation and least-privilege access to trading and journal data.
3. Maintainability through explicit module and adapter boundaries.
4. Reliable imports, deduplication, audit history, and background processing.
5. Responsive multi-device access without requiring full offline financial mutation.

## Product boundaries

The first delivery establishes identity, workspaces, trading accounts, an immutable execution ledger, manual and file imports, trade reconstruction, journaling, tags, strategies, dashboards, reports, and progress rules. Replay/backtesting, mentorship, contextual AI, broker sync, and prop-firm finance tracking follow after the ledger and calculation engine are verified.

The application does not execute live trades. It must use original branding, code, layouts, and assets rather than copying proprietary implementation details.

## Known unknowns

- Initial broker/file formats and direct-sync authorization requirements.
- Exact matching method for partial fills, options, futures, FX, and multi-currency activity.
- Market-data vendor, entitlements, and fidelity required for replay and backtesting.
- Offline editing, compliance jurisdictions, data residency, retention, and recovery targets.
- AI provider, data-retention terms, and budget.
