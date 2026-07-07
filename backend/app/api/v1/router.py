from fastapi import APIRouter

from app.api.v1.endpoints import (
    budgets,
    dashboard,
    expenses,
    health,
    incomes,
    insights,
    profile,
)

api_router = APIRouter()
api_router.include_router(health.router, tags=["health"])
api_router.include_router(profile.router, prefix="/profile", tags=["profile"])
api_router.include_router(incomes.router, prefix="/incomes", tags=["incomes"])
api_router.include_router(expenses.router, prefix="/expenses", tags=["expenses"])
api_router.include_router(budgets.router, prefix="/budgets", tags=["budgets"])
api_router.include_router(dashboard.router, prefix="/dashboard", tags=["dashboard"])
api_router.include_router(insights.router, prefix="/insights", tags=["insights"])
