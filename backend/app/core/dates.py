from datetime import date, datetime
from zoneinfo import ZoneInfo

APP_TIMEZONE = ZoneInfo("Europe/Istanbul")


def current_month() -> str:
    return datetime.now(APP_TIMEZONE).strftime("%Y-%m")


def month_start(month: str) -> date:
    """First day of a `YYYY-MM` month."""
    return date.fromisoformat(f"{month}-01")


def shift_month(month: str, offset: int) -> str:
    """`shift_month("2027-01", -1)` is `"2026-12"`."""
    start = month_start(month)
    index = start.year * 12 + start.month - 1 + offset
    return f"{index // 12:04d}-{index % 12 + 1:02d}"
