-- Finance records are written by FastAPI. RLS is the second line of defence
-- for anyone who reaches the tables with a user token.

create table public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text not null check (btrim(full_name) <> '' and char_length(full_name) <= 120),
  school_name text check (btrim(school_name) <> '' and char_length(school_name) <= 120),
  currency text not null default 'TRY' check (currency = 'TRY'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users (id) on delete cascade,
  type text not null check (type in ('expense', 'income')),
  slug text not null check (slug ~ '^[a-z][a-z0-9_]*$'),
  name text not null check (btrim(name) <> ''),
  is_system boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (is_system = (user_id is null)),
  unique nulls not distinct (user_id, type, slug),
  unique (id, type)
);

-- category_type is constant. With the composite key it stops an expense from
-- pointing at an income category, and the other way round.
create table public.expenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  category_id uuid not null,
  category_type text not null default 'expense' check (category_type = 'expense'),
  amount numeric(12, 2) not null check (amount > 0),
  expense_date date not null,
  note text check (char_length(note) <= 280),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (category_id, category_type) references public.categories (id, type)
);

create table public.incomes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  category_id uuid not null,
  category_type text not null default 'income' check (category_type = 'income'),
  amount numeric(12, 2) not null check (amount > 0),
  income_date date not null,
  note text check (char_length(note) <= 280),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (category_id, category_type) references public.categories (id, type)
);

create table public.budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  period_month date not null check (extract(day from period_month) = 1),
  target_amount numeric(12, 2) not null check (target_amount >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, period_month)
);

create index expenses_user_date_idx on public.expenses (user_id, expense_date desc);
create index expenses_category_idx on public.expenses (category_id);
create index incomes_user_date_idx on public.incomes (user_id, income_date desc);
create index incomes_category_idx on public.incomes (category_id);

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_updated_at before update on public.users
  for each row execute function public.set_updated_at();
create trigger set_updated_at before update on public.categories
  for each row execute function public.set_updated_at();
create trigger set_updated_at before update on public.expenses
  for each row execute function public.set_updated_at();
create trigger set_updated_at before update on public.incomes
  for each row execute function public.set_updated_at();
create trigger set_updated_at before update on public.budgets
  for each row execute function public.set_updated_at();

-- Every sign-up gets a profile, so records always have a user to point at.
create function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.users (id, email, full_name)
  values (
    new.id,
    new.email,
    left(
      coalesce(
        nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''),
        nullif(split_part(new.email, '@', 1), ''),
        'Student'
      ),
      120
    )
  );
  return new;
end;
$$;

revoke execute on function public.create_profile_for_new_user() from public;

create trigger create_profile_after_signup after insert on auth.users
  for each row execute function public.create_profile_for_new_user();
