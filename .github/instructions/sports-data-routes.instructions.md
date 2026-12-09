---
applyTo: "apps/worker/src/routes/sports-*.ts"
---
- Parse query parameters explicitly and validate numeric parameters (such as `season`) before passing them to `SportsDataService`.
- Always type route JSON payloads with interfaces from `services/sports-data/contracts.ts`.
- Mount new `sports-*.ts` sub-routers in `apps/worker/src/routes/sports.ts` under `/api/sports`.
