from typing import Any, Literal

from pydantic import field_validator, model_validator

from src.allocations import AllocationRuleResponse
from src.auth.schemas import UserResponse
from src.models import CustomModel
from src.paycheques.schemas import PaychequeResponse
from src.paycheques.utils import parse_cents
from src.sources.schemas import SourceResponse

MIN_GOAL_YEAR = 1900
MAX_GOAL_YEAR = 2100
MAX_GOAL_YEARS_BATCH = 50


def _parse_goal_year(value: Any) -> int:
    if isinstance(value, bool):
        raise ValueError(f"Year must be between {MIN_GOAL_YEAR} and {MAX_GOAL_YEAR}")
    if isinstance(value, int):
        year = value
    elif isinstance(value, str):
        raw = value.strip()
        if not raw.isdigit() or len(raw) != 4:
            raise ValueError(f"Year must be between {MIN_GOAL_YEAR} and {MAX_GOAL_YEAR}")
        year = int(raw)
    else:
        raise ValueError(f"Year must be between {MIN_GOAL_YEAR} and {MAX_GOAL_YEAR}")
    if not (MIN_GOAL_YEAR <= year <= MAX_GOAL_YEAR):
        raise ValueError(f"Year must be between {MIN_GOAL_YEAR} and {MAX_GOAL_YEAR}")
    return year


class GoalUpdate(CustomModel):
    goal: int | None = None
    year: int | None = None
    goals: dict[int, int | None] | None = None

    @field_validator("goal", mode="before")
    @classmethod
    def validate_goal(cls, value: Any) -> int | None:
        return parse_cents(value, "Goal", required=False)

    @field_validator("year", mode="before")
    @classmethod
    def validate_year(cls, value: Any) -> int | None:
        if value is None or (isinstance(value, str) and value.strip() == ""):
            return None
        return _parse_goal_year(value)

    @field_validator("goals", mode="before")
    @classmethod
    def validate_goals(cls, value: Any) -> dict[int, int | None] | None:
        if value is None:
            return None
        if not isinstance(value, dict):
            raise ValueError("Goals must be a mapping of year to amount")
        if len(value) > MAX_GOAL_YEARS_BATCH:
            raise ValueError(f"At most {MAX_GOAL_YEARS_BATCH} years can be updated at once")
        parsed: dict[int, int | None] = {}
        for raw_year, raw_amount in value.items():
            yr = _parse_goal_year(raw_year)
            parsed[yr] = parse_cents(raw_amount, f"Goal ({yr})", required=False)
        return parsed

    @model_validator(mode="after")
    def validate_shape(self) -> "GoalUpdate":
        if self.goals is not None and (self.goal is not None or self.year is not None):
            raise ValueError("Provide either 'goals' or 'goal', not both.")
        return self


Currency = Literal["CAD", "USD", "EUR", "GBP", "AUD"]
CURRENCIES: tuple[str, ...] = ("CAD", "USD", "EUR", "GBP", "AUD")
DEFAULT_CURRENCY = "CAD"


class CurrencyUpdate(CustomModel):
    currency: Currency


class StateResponse(CustomModel):
    user: UserResponse | None = None
    sources: list[SourceResponse]
    paycheques: list[PaychequeResponse]
    settings: dict[str, str]
    allocations: list[AllocationRuleResponse] = []

