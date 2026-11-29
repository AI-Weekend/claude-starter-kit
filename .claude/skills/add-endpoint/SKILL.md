---
name: add-endpoint
description: Use when the user asks to add a new API endpoint or route to expense-api.
---

# Add an endpoint — expense-api

1. **Model first.** Put request/response shapes in `app/models.py` as Pydantic
   models with `Field` constraints (e.g. `gt=0` for money). Never return raw dicts.
2. **Route in `app/main.py`.** Type-hint the return value. FastAPI uses it as the
   response model.
   - Static paths (`/expenses/total`) MUST be declared **above**
     `/expenses/{expense_id}`. Otherwise FastAPI tries to parse `total` as an int and returns 422.
   - Use `status.HTTP_201_CREATED` for creates and `204` for deletes. Raise
     `HTTPException(404, "... not found")` when a resource is missing.
   - Log with `logger.info(...)`, never `print`.
3. **Storage stays behind functions.** Call `save_expense` / `list_expenses` /
   `get_expense` / `delete_expense`. Don't touch `_expenses` from a route.
4. **Test it** in `tests/test_expenses.py` with the `client` fixture (it resets
   storage). Cover the happy path plus one error case (404 or 422).
5. **Verify:** `uv run ruff check .` then `uv run pytest -q`.
   `test_total_sums_all_expenses` is already red on purpose (Session 04 bug).
   Don't fix it unless asked.
