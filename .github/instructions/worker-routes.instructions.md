---
applyTo: "apps/worker/src/routes/**/*.ts"
---
- Use Hono routers with typed `Bindings` (`DB: D1Database`).
- Inject repositories and services via shared context/middleware rather than instantiating them inside every route callback.
- Return typed contract interfaces from `services/*/contracts.ts` and handle domain errors with explicit HTTP status codes.
