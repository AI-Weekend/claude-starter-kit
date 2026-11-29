# API conventions

- New error responses use `{ "error": { "code": "snake_case", "message": "..." } }`.
- Every new endpoint gets a success test and a failure test.
- Health checks return `{ "status": "ok", "uptime_seconds": <number> }`.
