---
applyTo: "services/**/repository.ts"
---
- Always use `.prepare(...).bind(...)` for query parameters; never interpolate strings into SQL.
- Define explicit `*Row` interfaces matching D1 `snake_case` columns and convert them via `map*Row()` functions to `camelCase` domain types.
- Convert SQLite `null` values to `undefined` for optional TypeScript properties.
