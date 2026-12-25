from datetime import datetime
from zoneinfo import ZoneInfo

APP_TIMEZONE = ZoneInfo("Europe/Istanbul")


def current_month() -> str:
    return datetime.now(APP_TIMEZONE).strftime("%Y-%m")
