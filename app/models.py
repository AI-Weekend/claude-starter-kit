from typing import Literal

from pydantic import BaseModel, Field


class HealthStatus(BaseModel):
    status: Literal["ok"] = "ok"


class ExpenseIn(BaseModel):
    description: str = Field(min_length=1, max_length=200)
    amount: float = Field(gt=0, description="Amount in TRY.")
    category: str = "other"


class Expense(ExpenseIn):
    id: int


class ExpenseTotal(BaseModel):
    count: int
    total: float
