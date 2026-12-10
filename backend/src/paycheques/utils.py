from decimal import ROUND_HALF_UP, Decimal, InvalidOperation
from typing import Any, overload

from src.paycheques.constants import MAX_DOLLARS


@overload
def parse_cents(value: Any, field: str, required: bool = True, allow_zero: bool = False) -> int: ...


@overload
def parse_cents(
    value: Any, field: str, required: bool = False, allow_zero: bool = False
) -> int | None: ...


def parse_cents(
    value: Any, field: str, required: bool = True, allow_zero: bool = False
) -> int | None:
    if value is None or (not isinstance(value, bool) and str(value).strip() == ""):
        if required:
            raise ValueError(f"{field} is required")
        return None
    if isinstance(value, bool):
        raise ValueError(f"{field} must be a number")
    try:
        d = Decimal(str(value).replace(",", "").replace("$", "").strip())
    except InvalidOperation:
        raise ValueError(f"{field} must be a number") from None
    if not d.is_finite():
        raise ValueError(f"{field} must be between 0 and 10,000,000")
    cents = int((d * 100).quantize(Decimal(1), ROUND_HALF_UP))
    if (cents < 0 if allow_zero else cents <= 0) or cents >= MAX_DOLLARS * 100:
        raise ValueError(f"{field} must be between 0 and 10,000,000")
    return cents


def parse_optional_cents(val: object, field_name: str, allow_zero: bool = True) -> int | None:
    return parse_cents(val, field_name, required=False, allow_zero=allow_zero)


def validate_paystub_breakdown(
    amount_cents: int,
    gross_cents: int | None,
    tax_cents: int | None,
    deductions_cents: int | None,
    reimbursement_cents: int | None = None,
) -> tuple[int | None, int | None, int | None]:
    """
    Validates cross-field invariants for a paycheque breakdown.
    If tax_cents or deductions_cents are provided without gross_cents, auto-derives gross_cents.
    Reimbursements are non-taxable money that can push take-home above gross.
    """
    earned_net = amount_cents - (reimbursement_cents or 0)
    if earned_net <= 0:
        raise ValueError("Reimbursements must be less than take-home pay.")
    if gross_cents is None and (tax_cents is not None or deductions_cents is not None):
        gross_cents = earned_net + (tax_cents or 0) + (deductions_cents or 0)

    if gross_cents is not None:
        if gross_cents < earned_net:
            raise ValueError("Gross pay must be greater than or equal to net pay.")
        total_withheld = (tax_cents or 0) + (deductions_cents or 0)
        if total_withheld > (gross_cents - earned_net):
            raise ValueError(
                "Sum of taxes and deductions cannot exceed the difference "
                "between gross and net pay."
            )

    return gross_cents, tax_cents, deductions_cents


def parse_tax_reserve_bps(val: object) -> int:
    """Validates range 0 <= bps <= 6000 (0% to 60%)."""
    if val is None or val == "":
        return 0
    if isinstance(val, bool):
        raise ValueError("tax_reserve_bps must be an integer between 0 and 6000")
    try:
        bps = int(val)  # type: ignore[call-overload]
    except (ValueError, TypeError) as exc:
        raise ValueError("tax_reserve_bps must be an integer between 0 and 6000") from exc
    if not (0 <= bps <= 6000):
        raise ValueError("tax_reserve_bps must be between 0 and 6000 (0% to 60%)")
    return bps


_CSV_ESCAPED_FORMULA_CHARS = ("=", "+", "-", "@")


def unescape_csv_cell(text: str) -> str:
    """Strip a single leading apostrophe added to neutralize CSV formula prefixes."""
    if len(text) >= 2 and text[0] == "'" and text[1] in _CSV_ESCAPED_FORMULA_CHARS:
        return text[1:]
    return text


