from uuid import UUID

from psycopg import sql

from app.core.database import DictConnection, account_not_found
from app.schemas.profile import ProfileResponse, ProfileUpdate
from app.services.budget_service import get_budget


def get_profile(db: DictConnection, user_id: UUID) -> ProfileResponse:
    """The database creates the profile at sign-up, see supabase/migrations."""
    row = db.execute(
        "select id, id as user_id, full_name, school_name, currency,"
        " created_at, updated_at from public.users where id = %s",
        (user_id,),
    ).fetchone()
    if row is None:
        raise account_not_found()
    return ProfileResponse(
        **row, monthly_budget_target=get_budget(db, user_id).target_amount
    )


def update_profile(
    db: DictConnection, user_id: UUID, payload: ProfileUpdate
) -> ProfileResponse:
    changes = payload.model_dump(exclude_unset=True)
    if changes:
        db.execute(
            sql.SQL("update public.users set {} where id = %(user_id)s").format(
                sql.SQL(", ").join(
                    sql.SQL("{} = {}").format(sql.Identifier(c), sql.Placeholder(c))
                    for c in changes
                )
            ),
            {**changes, "user_id": user_id},
        )
    return get_profile(db, user_id)
