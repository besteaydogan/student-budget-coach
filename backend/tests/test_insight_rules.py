from decimal import Decimal

import pytest

from app.core.dates import shift_month
from app.schemas.common import ExpenseCategory
from app.schemas.insight import CategorySpendingItem, SpendingInsightItem
from app.services.budget_service import calculate_usage
from app.services.insight_rules import CATEGORY_NAMES, build_insights


def insights(
    spent: str = "0", target: str = "0", previous: str = "0"
) -> dict[str, SpendingInsightItem]:
    budget = calculate_usage(Decimal(target), Decimal(spent))
    return {i.type: i for i in build_insights([], budget, Decimal(previous))}


@pytest.mark.parametrize(
    ("spent", "expected"),
    [
        ("50", None),
        ("74.99", None),
        ("75", "budget_warning"),
        ("80", "budget_warning"),
        ("100", "budget_warning"),
        ("100.01", "budget_exceeded"),
    ],
)
def test_budget_thresholds(spent: str, expected: str | None) -> None:
    assert list(insights(spent, target="100")) == ([expected] if expected else [])


def test_budget_amounts() -> None:
    warning = insights("80", target="100")["budget_warning"]
    exceeded = insights("130", target="100")["budget_exceeded"]

    assert (warning.severity, warning.amount) == ("warning", 20)
    assert "%80" in warning.message
    assert (exceeded.severity, exceeded.amount) == ("danger", 30)


def test_slightly_over_a_large_budget_is_exceeded() -> None:
    assert "budget_exceeded" in insights("1000000.01", target="1000000")


def test_no_target_means_no_budget_insight() -> None:
    assert insights("500") == {}


@pytest.mark.parametrize(
    ("spent", "previous", "expected"),
    [("119", "100", False), ("120", "100", True), ("50", "0", False)],
)
def test_spending_increase(spent: str, previous: str, expected: bool) -> None:
    assert ("spending_increase" in insights(spent, previous=previous)) is expected


def test_every_category_has_a_turkish_name() -> None:
    assert set(CATEGORY_NAMES) == set(ExpenseCategory)


def test_top_category() -> None:
    category = CategorySpendingItem(
        category=ExpenseCategory.RENT,
        total_amount=Decimal(60),
        transaction_count=1,
        percent_of_total=Decimal("66.67"),
    )

    [top] = build_insights([category], calculate_usage(Decimal(0), Decimal(90)), 0)

    assert (top.type, top.category, top.amount) == ("top_category", "rent", 60)
    assert top.message == "Bu ayki harcamanın %66 kadarı Kira kategorisinde."


@pytest.mark.parametrize(
    ("month", "offset", "expected"),
    [
        ("2027-01", -1, "2026-12"),
        ("2026-12", 1, "2027-01"),
        ("2026-12", -11, "2026-01"),
        ("2026-12", -12, "2025-12"),
        ("2026-06", 0, "2026-06"),
    ],
)
def test_shift_month(month: str, offset: int, expected: str) -> None:
    assert shift_month(month, offset) == expected
