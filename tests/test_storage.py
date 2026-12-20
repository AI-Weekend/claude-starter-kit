import pytest

from app.models import ExpenseIn
from app.storage import (
    delete_expense,
    get_expense,
    list_expenses,
    reset_storage,
    save_expense,
)


@pytest.fixture(autouse=True)
def _clean_storage() -> None:
    reset_storage()


def test_save_assigns_increasing_ids_and_get_returns_it() -> None:
    first = save_expense(ExpenseIn(description="Simit", amount=15))
    second = save_expense(ExpenseIn(description="Çay", amount=10))

    assert (first.id, second.id) == (1, 2)
    assert get_expense(first.id) == first


def test_list_filters_by_category() -> None:
    save_expense(ExpenseIn(description="Pide", amount=180, category="food"))
    save_expense(ExpenseIn(description="Ferry", amount=40, category="transport"))

    assert [expense.description for expense in list_expenses("food")] == ["Pide"]
    assert len(list_expenses()) == 2


def test_delete_reports_whether_expense_existed() -> None:
    expense = save_expense(ExpenseIn(description="Bus", amount=20))

    assert delete_expense(expense.id) is True
    assert delete_expense(expense.id) is False
    assert get_expense(expense.id) is None


def test_reset_clears_expenses_and_restarts_ids() -> None:
    save_expense(ExpenseIn(description="Cinema", amount=30))

    reset_storage()

    assert list_expenses() == []
    assert save_expense(ExpenseIn(description="Menemen", amount=90)).id == 1
