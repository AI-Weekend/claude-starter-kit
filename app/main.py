import logging

from fastapi import FastAPI, HTTPException, status

from app import storage
from app.models import Expense, ExpenseIn, ExpenseTotal

logger = logging.getLogger(__name__)

app = FastAPI(title="expense-api", version="0.1.0")


@app.get("/health")
def health() -> dict[str, str]:
    """Liveness probe for the load balancer."""
    return {"status": "ok"}


@app.get("/expenses")
def read_expenses(category: str | None = None) -> list[Expense]:
    return storage.list_expenses(category)


@app.post("/expenses", status_code=status.HTTP_201_CREATED)
def create_expense(data: ExpenseIn) -> Expense:
    expense = storage.save_expense(data)
    logger.info("created expense %s", expense.id)
    return expense


@app.get("/expenses/total")
def read_total() -> ExpenseTotal:
    expenses = storage.list_expenses()
    total = sum(expense.amount for expense in expenses)
    return ExpenseTotal(count=len(expenses), total=round(total, 2))


@app.get("/expenses/{expense_id}")
def read_expense(expense_id: int) -> Expense:
    expense = storage.get_expense(expense_id)
    if expense is None:
        raise HTTPException(status_code=404, detail="Expense not found")
    return expense


@app.delete("/expenses/{expense_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_expense(expense_id: int) -> None:
    if not storage.delete_expense(expense_id):
        raise HTTPException(status_code=404, detail="Expense not found")
