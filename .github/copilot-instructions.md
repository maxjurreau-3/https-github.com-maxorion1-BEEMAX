# MAX-SPORTS / BEEMAX Repository Instructions

## Architecture & Module Boundaries
- **Stack:** TypeScript, Cloudflare Workers, Cloudflare D1 (SQLite), `max-core`, `portal-os`, BEEMAX ICVs, and Portal-OS1 React UI.
- **Layering Rule:** Route handlers in `apps/worker/src/routes/` must remain thin—validate input, call a `Service`, and return typed HTTP responses. Never execute raw D1 SQL inside route handlers.
- **Repository Pattern:** All D1 queries live in `services/<domain>/repository.ts` using parameterized `.bind(...)` statements. Explicitly map SQLite `snake_case` columns to TypeScript `camelCase` domain types; never rely on `SELECT *` implicit casting.
- **Shared Contracts:** Request/response payloads must be strongly typed in `contracts.ts` or `max-core/contracts`—never use `unknown[]` or `any` for API responses.

## Domain Implementation Conventions
- **MAX-DATA (`services/sports-data/`):** D1 is the single source of truth. Normalize NFL and NBA provider payloads inside `providers/` before persistence.
- **MAX-SIM (`services/sports-sim/`):** Bound Monte Carlo iterations to stay within Cloudflare Worker CPU/memory limits and persist deterministic seeds in `sports_simulations`.
- **MAX-PREDICT (`services/sports-predict/`):** Never overwrite historical forecasts; insert immutable rows into `sports_prediction_versions` whenever inputs or model weights change.
- **MAX-ACCURACY (`services/sports-accuracy/`):** Grade settled games against the exact `sports_prediction_versions` snapshot active at kickoff/tipoff.
- **BEEMAX (`icvs/sports/`):** Register all natural-language intents in the BEEMAX intent registry and route exclusively through documented `/api/sports/*` contracts.

## Error Handling, Testing & OpenAPI
- Throw typed domain errors (for example `NotFoundError` or `ValidationError`) in `service.ts` and map them to HTTP status codes (`404`, `400`) in Worker middleware—never leak raw `Error` strings as `500` responses.
- Every new route or service requires matching unit tests (`tests/unit/sports/`), integration tests (`tests/integration/sports/`), and schema updates in `openapi/sports.yaml`, validated with Spectral/Redocly.
