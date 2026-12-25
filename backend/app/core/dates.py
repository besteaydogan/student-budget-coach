from datetime import date, datetime
from zoneinfo import ZoneInfo

APP_TIMEZONE = ZoneInfo("Europe/Istanbul")


def current_month() -> str:
    return datetime.now(APP_TIMEZONE).strftime("%Y-%m")


def month_start(month: str) -> date:
    """First day of a `YYYY-MM` month."""
    return date.fromisoformat(f"{month}-01")
