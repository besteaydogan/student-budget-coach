-- Slugs must match ExpenseCategory and IncomeSource in backend/app/schemas/common.py.
insert into public.categories (type, slug, name, is_system) values
  ('expense', 'food', 'Food', true),
  ('expense', 'transport', 'Transport', true),
  ('expense', 'social', 'Social', true),
  ('expense', 'bills', 'Bills', true),
  ('expense', 'education', 'Education', true),
  ('expense', 'rent', 'Rent', true),
  ('expense', 'groceries', 'Groceries', true),
  ('expense', 'other', 'Other', true),
  ('income', 'allowance', 'Allowance', true),
  ('income', 'scholarship', 'Scholarship', true),
  ('income', 'part_time_job', 'Part-time Job', true),
  ('income', 'freelance', 'Freelance', true),
  ('income', 'family_support', 'Family Support', true),
  ('income', 'other', 'Other', true);
