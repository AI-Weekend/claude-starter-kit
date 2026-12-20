import itertools

from app.models import Expense, ExpenseIn

_expenses: dict[int, Expense] = {}
_ids = itertools.count(1)


def reset_storage() -> None:
    global _ids
    _expenses.clear()
    _ids = itertools.count(1)


def save_expense(data: ExpenseIn) -> Expense:
    expense = Expense(id=next(_ids), **data.model_dump())
    _expenses[expense.id] = expense
    return expense


def list_expenses(category: str | None = None) -> list[Expense]:
    expenses = list(_expenses.values())
    if category is not None:
        expenses = [expense for expense in expenses if expense.category == category]
    return expenses


def get_expense(expense_id: int) -> Expense | None:
    return _expenses.get(expense_id)


def delete_expense(expense_id: int) -> bool:
    return _expenses.pop(expense_id, None) is not None
