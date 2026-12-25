-- Accounts created before the sign-up trigger existed have no profile yet.
insert into public.users (id, email, full_name)
select
  id,
  email,
  left(
    coalesce(
      nullif(btrim(raw_user_meta_data ->> 'full_name'), ''),
      nullif(split_part(email, '@', 1), ''),
      'Student'
    ),
    120
  )
from auth.users
on conflict (id) do nothing;
