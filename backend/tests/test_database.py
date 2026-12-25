import json
from datetime import date
from uuid import UUID

import psycopg
import pytest
from psycopg import errors, sql

from app.schemas.common import ExpenseCategory, IncomeSource
from tests.conftest import EARLY_USER_ID, sign_up

TABLES = ["users", "categories", "expenses", "incomes", "budgets"]


def category_id(db: psycopg.Connection, type_: str, slug: str) -> UUID:
    row = db.execute(
        "select id from public.categories where is_system and type = %s and slug = %s",
        (type_, slug),
    ).fetchone()
    assert row is not None
    return row[0]


def add_expense(db: psycopg.Connection, user_id: UUID, **changes: object) -> None:
    values = {
        "user_id": user_id,
        "category_id": changes.pop("category_id", None)
        or category_id(db, "expense", "food"),
        "amount": 120.5,
        "expense_date": date(2026, 12, 1),
    } | changes
    db.execute(
        "insert into public.expenses (user_id, category_id, amount, expense_date)"
        " values (%(user_id)s, %(category_id)s, %(amount)s, %(expense_date)s)",
        values,
    )


def act_as(db: psycopg.Connection, user_id: UUID) -> None:
    claims = json.dumps({"sub": str(user_id)})
    db.execute("select set_config('request.jwt.claims', %s, true)", (claims,))
    db.execute("set local role authenticated")


def test_system_categories_match_the_api(db: psycopg.Connection) -> None:
    rows = db.execute("select type, slug from public.categories").fetchall()

    expected = [("expense", c.value) for c in ExpenseCategory]
    expected += [("income", s.value) for s in IncomeSource]
    assert sorted(rows) == sorted(expected)


@pytest.mark.parametrize(
    ("email", "metadata", "expected"),
    [
        ("ada@example.com", {"full_name": " Ada Yilmaz "}, "Ada Yilmaz"),
        ("ada@example.com", {"full_name": "  "}, "ada"),
        ("ada@example.com", {}, "ada"),
        ("ada@example.com", {"full_name": "x" * 200}, "x" * 120),
    ],
)
def test_sign_up_creates_a_profile(
    db: psycopg.Connection, email: str, metadata: dict[str, str], expected: str
) -> None:
    user_id = sign_up(db, email, **metadata)

    row = db.execute(
        "select full_name, currency from public.users where id = %s", (user_id,)
    ).fetchone()
    assert row == (expected, "TRY")


def test_account_from_before_the_trigger_has_a_profile(
    db: psycopg.Connection,
) -> None:
    row = db.execute(
        "select full_name from public.users where id = %s", (EARLY_USER_ID,)
    ).fetchone()

    assert row == ("early",)


def test_rls_is_enabled_on_every_public_table(db: psycopg.Connection) -> None:
    rows = db.execute(
        "select relname, relrowsecurity from pg_class"
        " where relnamespace = 'public'::regnamespace and relkind = 'r'"
    ).fetchall()

    assert dict(rows) == dict.fromkeys(TABLES, True)


def test_user_sees_only_own_records(db: psycopg.Connection) -> None:
    ada, can = sign_up(db, "ada@example.com"), sign_up(db, "can@example.com")
    add_expense(db, ada)
    add_expense(db, can)

    act_as(db, ada)

    assert db.execute("select user_id from public.expenses").fetchall() == [(ada,)]
    assert db.execute("select id from public.users").fetchall() == [(ada,)]
    changed = db.execute(
        "update public.expenses set amount = 1 where user_id = %s", [can]
    )
    assert changed.rowcount == 0
    deleted = db.execute("delete from public.expenses where user_id = %s", [can])
    assert deleted.rowcount == 0


def test_user_cannot_write_for_someone_else(db: psycopg.Connection) -> None:
    ada, can = sign_up(db, "ada@example.com"), sign_up(db, "can@example.com")
    act_as(db, ada)

    with pytest.raises(errors.InsufficientPrivilege):
        add_expense(db, can)


@pytest.mark.parametrize("table", TABLES)
def test_anonymous_role_has_no_access(db: psycopg.Connection, table: str) -> None:
    db.execute("set local role anon")

    with pytest.raises(errors.InsufficientPrivilege):
        db.execute(sql.SQL("select 1 from public.{}").format(sql.Identifier(table)))


def test_amount_must_be_positive(db: psycopg.Connection) -> None:
    ada = sign_up(db, "ada@example.com")

    with pytest.raises(errors.CheckViolation):
        add_expense(db, ada, amount=0)


def test_expense_cannot_use_an_income_category(db: psycopg.Connection) -> None:
    ada = sign_up(db, "ada@example.com")

    with pytest.raises(errors.ForeignKeyViolation):
        add_expense(db, ada, category_id=category_id(db, "income", "scholarship"))


def test_one_budget_per_month(db: psycopg.Connection) -> None:
    ada = sign_up(db, "ada@example.com")
    insert = (
        "insert into public.budgets (user_id, period_month, target_amount)"
        " values (%s, %s, 7500)"
    )
    db.execute(insert, (ada, date(2026, 12, 1)))

    with pytest.raises(errors.UniqueViolation):
        db.execute(insert, (ada, date(2026, 12, 1)))


def test_budget_month_is_stored_as_first_day(db: psycopg.Connection) -> None:
    ada = sign_up(db, "ada@example.com")

    with pytest.raises(errors.CheckViolation):
        db.execute(
            "insert into public.budgets (user_id, period_month, target_amount)"
            " values (%s, '2026-12-15', 7500)",
            (ada,),
        )


def test_deleting_the_account_deletes_its_records(db: psycopg.Connection) -> None:
    ada = sign_up(db, "ada@example.com")
    add_expense(db, ada)

    db.execute("delete from auth.users where id = %s", (ada,))

    left = db.execute(
        "select count(*) from public.expenses where user_id = %s", (ada,)
    ).fetchone()
    assert left == (0,)
