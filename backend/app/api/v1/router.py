from fastapi import APIRouter, Depends

from app.api.v1.endpoints import (
    budgets,
    dashboard,
    expenses,
    health,
    incomes,
    insights,
    profile,
)
from app.core.auth import get_current_user_id

# Everything except the health check needs a signed-in user.
protected_router = APIRouter(
    dependencies=[Depends(get_current_user_id)],
    responses={401: {"description": "Invalid or missing access token"}},
)
protected_router.include_router(profile.router, prefix="/profile", tags=["profile"])
protected_router.include_router(incomes.router, prefix="/incomes", tags=["incomes"])
protected_router.include_router(expenses.router, prefix="/expenses", tags=["expenses"])
protected_router.include_router(budgets.router, prefix="/budgets", tags=["budgets"])
protected_router.include_router(
    dashboard.router, prefix="/dashboard", tags=["dashboard"]
)
protected_router.include_router(insights.router, prefix="/insights", tags=["insights"])

api_router = APIRouter()
api_router.include_router(health.router, tags=["health"])
api_router.include_router(protected_router)
