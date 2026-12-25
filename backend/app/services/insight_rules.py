"""Rules that turn a month's numbers into short messages. No database here."""

from decimal import Decimal

from app.schemas.budget import BudgetUsage
from app.schemas.insight import CategorySpendingItem, SpendingInsightItem

BUDGET_WARNING_PERCENT = 75
SPENDING_INCREASE_PERCENT = 20


def build_insights(
    categories: list[CategorySpendingItem],
    budget: BudgetUsage,
    previous_expense: Decimal,
) -> list[SpendingInsightItem]:
    """`categories` must be sorted from the highest total to the lowest."""
    insights = [
        _budget_usage(budget),
        _spending_increase(budget.spent_amount, previous_expense),
        _top_category(categories),
    ]
    return [insight for insight in insights if insight is not None]


def _budget_usage(budget: BudgetUsage) -> SpendingInsightItem | None:
    if not budget.target_amount or budget.usage_percent < BUDGET_WARNING_PERCENT:
        return None
    if budget.remaining_amount < 0:
        return SpendingInsightItem(
            type="budget_exceeded",
            severity="danger",
            title="Budget exceeded",
            message="You have spent more than your monthly budget.",
            category=None,
            amount=-budget.remaining_amount,
        )
    return SpendingInsightItem(
        type="budget_warning",
        severity="warning",
        title="Budget is running low",
        message=(f"You have used {int(budget.usage_percent)}% of your monthly budget."),
        category=None,
        amount=budget.remaining_amount,
    )


def _spending_increase(
    expense: Decimal, previous_expense: Decimal
) -> SpendingInsightItem | None:
    if not previous_expense:
        return None
    increase = (expense - previous_expense) / previous_expense * 100
    if increase < SPENDING_INCREASE_PERCENT:
        return None
    return SpendingInsightItem(
        type="spending_increase",
        severity="warning",
        title="Spending is up",
        message=f"You have spent {int(increase)}% more than in the previous month.",
        category=None,
        amount=expense - previous_expense,
    )


def _top_category(categories: list[CategorySpendingItem]) -> SpendingInsightItem | None:
    if not categories:
        return None
    top = categories[0]
    name = top.category.value.capitalize()
    return SpendingInsightItem(
        type="top_category",
        severity="info",
        title="Highest spending category",
        message=(
            f"{name} is {int(top.percent_of_total)}% of your spending this month."
        ),
        category=top.category,
        amount=top.total_amount,
    )
