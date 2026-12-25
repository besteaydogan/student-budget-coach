"""Rules that turn a month's numbers into short messages. No database here."""

from decimal import Decimal

from app.schemas.budget import BudgetUsage
from app.schemas.common import ExpenseCategory
from app.schemas.insight import CategorySpendingItem, SpendingInsightItem

BUDGET_WARNING_PERCENT = 75
SPENDING_INCREASE_PERCENT = 20

# The same names as in mobile/src/constants/strings.ts.
CATEGORY_NAMES = {
    ExpenseCategory.FOOD: "Yemek",
    ExpenseCategory.TRANSPORT: "Ulaşım",
    ExpenseCategory.RENT: "Kira",
    ExpenseCategory.EDUCATION: "Eğitim",
    ExpenseCategory.SOCIAL: "Sosyal",
    ExpenseCategory.GROCERIES: "Market",
    ExpenseCategory.BILLS: "Faturalar",
    ExpenseCategory.OTHER: "Diğer",
}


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
            title="Bütçeni aştın",
            message="Aylık bütçenden fazla harcadın.",
            category=None,
            amount=-budget.remaining_amount,
        )
    return SpendingInsightItem(
        type="budget_warning",
        severity="warning",
        title="Bütçen azalıyor",
        message=f"Aylık bütçenin %{int(budget.usage_percent)} kadarını kullandın.",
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
        title="Harcaman arttı",
        message=f"Önceki aya göre %{int(increase)} daha fazla harcadın.",
        category=None,
        amount=expense - previous_expense,
    )


def _top_category(categories: list[CategorySpendingItem]) -> SpendingInsightItem | None:
    if not categories:
        return None
    top = categories[0]
    return SpendingInsightItem(
        type="top_category",
        severity="info",
        title="En çok harcanan kategori",
        message=(
            f"Bu ayki harcamanın %{int(top.percent_of_total)} kadarı "
            f"{CATEGORY_NAMES[top.category]} kategorisinde."
        ),
        category=top.category,
        amount=top.total_amount,
    )
