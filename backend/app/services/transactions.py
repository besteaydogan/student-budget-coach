"""Queries shared by expenses and incomes.

The two tables differ only in their names, so each service passes a
`TransactionTable` and maps the rows to its own schema.
"""

from collections.abc import Mapping
from dataclasses import dataclass
from datetime import date
from typing import Any, LiteralString
from uuid import UUID

from fastapi import HTTPException, status
from psycopg import errors, sql

from app.core.database import DictConnection

Row = dict[str, Any]


@dataclass(frozen=True)
class TransactionTable:
    name: LiteralString
    category_type: LiteralString
    category_field: LiteralString
    """API name of the category: `category` for expenses, `source` for incomes."""
    date_field: LiteralString

    def query(self, text: LiteralString) -> sql.Composed:
        return sql.SQL(text).format(
            table=sql.Identifier("public", self.name),
            category_field=sql.Identifier(self.category_field),
            date_field=sql.Identifier(self.date_field),
            columns=sql.SQL(
                "t.id, t.amount, c.slug as {category_field}, t.{date_field}, t.note,"
                " t.created_at, t.updated_at"
            ).format(
                category_field=sql.Identifier(self.category_field),
                date_field=sql.Identifier(self.date_field),
            ),
        )


def list_transactions(
    db: DictConnection,
    table: TransactionTable,
    user_id: UUID,
    month: date | None,
    category: str | None,
) -> list[Row]:
    return db.execute(
        table.query(
            "select {columns} from {table} t"
            " join public.categories c on c.id = t.category_id"
            " where t.user_id = %(user_id)s"
            " and (%(month)s::date is null or (t.{date_field} >= %(month)s::date"
            " and t.{date_field} < %(month)s::date + interval '1 month'))"
            " and (%(category)s::text is null or c.slug = %(category)s::text)"
            " order by t.{date_field} desc, t.created_at desc, t.id"
        ),
        {"user_id": user_id, "month": month, "category": category},
    ).fetchall()


def create_transaction(
    db: DictConnection, table: TransactionTable, user_id: UUID, values: Mapping
) -> Row:
    try:
        created = db.execute(
            table.query(
                "insert into {table} (user_id, category_id, amount, {date_field}, note)"
                " values (%(user_id)s, %(category_id)s, %(amount)s, %(date)s, %(note)s)"
                " returning id"
            ),
            {
                "user_id": user_id,
                "category_id": _category_id(db, table, values[table.category_field]),
                "amount": values["amount"],
                "date": values[table.date_field],
                "note": values["note"],
            },
        ).fetchone()
    except errors.ForeignKeyViolation as error:
        # The token outlives a deleted account by up to an hour.
        raise HTTPException(
            status.HTTP_401_UNAUTHORIZED, detail="Account no longer exists"
        ) from error
    assert created is not None
    return _get(db, table, user_id, created["id"])


def update_transaction(
    db: DictConnection,
    table: TransactionTable,
    user_id: UUID,
    transaction_id: UUID,
    changes: Mapping,
) -> Row:
    """Update only the given fields. An empty change returns the current row."""
    columns = {
        "category_id" if field == table.category_field else field: value
        for field, value in changes.items()
    }
    if "category_id" in columns:
        columns["category_id"] = _category_id(db, table, columns["category_id"])
    if columns:
        db.execute(
            sql.SQL(
                "update {table} set {changes}"
                " where id = %(transaction_id)s and user_id = %(user_id)s"
            ).format(
                table=sql.Identifier("public", table.name),
                changes=sql.SQL(", ").join(
                    sql.SQL("{} = {}").format(sql.Identifier(c), sql.Placeholder(c))
                    for c in columns
                ),
            ),
            {**columns, "transaction_id": transaction_id, "user_id": user_id},
        )
    return _get(db, table, user_id, transaction_id)


def delete_transaction(
    db: DictConnection, table: TransactionTable, user_id: UUID, transaction_id: UUID
) -> None:
    deleted = db.execute(
        table.query("delete from {table} where id = %s and user_id = %s"),
        (transaction_id, user_id),
    )
    if deleted.rowcount == 0:
        raise _not_found()


def _get(
    db: DictConnection, table: TransactionTable, user_id: UUID, transaction_id: UUID
) -> Row:
    row = db.execute(
        table.query(
            "select {columns} from {table} t"
            " join public.categories c on c.id = t.category_id"
            " where t.id = %s and t.user_id = %s"
        ),
        (transaction_id, user_id),
    ).fetchone()
    if row is None:
        raise _not_found()
    return row


def _category_id(db: DictConnection, table: TransactionTable, slug: str) -> UUID:
    row = db.execute(
        "select id from public.categories where is_system and type = %s and slug = %s",
        (table.category_type, slug),
    ).fetchone()
    if row is None:
        # The API accepts the slug, so a migration for it is missing.
        raise RuntimeError(f"Missing {table.category_type} category: {slug}")
    return row["id"]


def _not_found() -> HTTPException:
    # The same answer for someone else's record, so ids cannot be probed.
    return HTTPException(status.HTTP_404_NOT_FOUND, detail="Record not found")
