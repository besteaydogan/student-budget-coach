alter table public.users enable row level security;
alter table public.categories enable row level security;
alter table public.expenses enable row level security;
alter table public.incomes enable row level security;
alter table public.budgets enable row level security;

-- Supabase may grant every privilege on new tables by default. Start from none.
revoke all on public.users, public.categories, public.expenses, public.incomes,
  public.budgets from anon, authenticated;

grant select on public.users, public.categories to authenticated;
grant update (full_name, school_name, currency) on public.users to authenticated;
grant select, insert, update, delete on public.expenses, public.incomes,
  public.budgets to authenticated;

create policy "read own profile" on public.users
  for select to authenticated using (id = (select auth.uid()));
create policy "update own profile" on public.users
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "read system and own categories" on public.categories
  for select to authenticated using (is_system or user_id = (select auth.uid()));

create policy "manage own expenses" on public.expenses
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "manage own incomes" on public.incomes
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "manage own budgets" on public.budgets
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
