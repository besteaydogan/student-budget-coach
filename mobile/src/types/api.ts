export type UUIDString = string;

export type ISODateString = string;

export type ISODateTimeString = string;

export type YearMonthString = string;

export type CurrencyCode = "TRY";

export type DeleteResponse = {
  deleted: boolean;
  id: UUIDString;
};

export type Profile = {
  id: UUIDString;
  user_id: UUIDString;
  full_name: string;
  school_name: string | null;
  currency: CurrencyCode;
  monthly_budget_target: number;
  created_at: ISODateTimeString;
  updated_at: ISODateTimeString;
};

export type UpdateProfileInput = Partial<
  Pick<Profile, "full_name" | "school_name" | "currency">
>;

export type IncomeSource =
  | "allowance"
  | "scholarship"
  | "part_time_job"
  | "freelance"
  | "family_support"
  | "other";

export type Income = {
  id: UUIDString;
  amount: number;
  source: IncomeSource;
  income_date: ISODateString;
  note: string | null;
  created_at: ISODateTimeString;
  updated_at: ISODateTimeString;
};

export type ListIncomesParams = {
  month?: YearMonthString;
  source?: IncomeSource;
};

export type ListIncomesResponse = {
  items: Income[];
  total_amount: number;
};

export type CreateIncomeInput = {
  amount: number;
  source: IncomeSource;
  income_date: ISODateString;
  note?: string | null;
};

export type UpdateIncomeInput = Partial<CreateIncomeInput>;

export type ExpenseCategory =
  | "food"
  | "transport"
  | "social"
  | "bills"
  | "education"
  | "rent"
  | "groceries"
  | "other";

export type Expense = {
  id: UUIDString;
  amount: number;
  category: ExpenseCategory;
  expense_date: ISODateString;
  note: string | null;
  created_at: ISODateTimeString;
  updated_at: ISODateTimeString;
};

export type ListExpensesParams = {
  month?: YearMonthString;
  category?: ExpenseCategory;
};

export type ListExpensesResponse = {
  items: Expense[];
  total_amount: number;
};

export type CreateExpenseInput = {
  amount: number;
  category: ExpenseCategory;
  expense_date: ISODateString;
  note?: string | null;
};

export type UpdateExpenseInput = Partial<CreateExpenseInput>;

export type Budget = {
  id: UUIDString | null;
  month: YearMonthString;
  target_amount: number;
  spent_amount: number;
  remaining_amount: number;
  usage_percent: number;
  created_at: ISODateTimeString | null;
  updated_at: ISODateTimeString | null;
};

export type GetBudgetParams = {
  month?: YearMonthString;
};

export type UpsertBudgetInput = {
  month?: YearMonthString;
  target_amount: number;
};

export type DashboardBudgetSummary = Pick<
  Budget,
  "target_amount" | "spent_amount" | "remaining_amount" | "usage_percent"
>;

export type RecentTransaction = {
  id: UUIDString;
  type: "income" | "expense";
  amount: number;
  category: ExpenseCategory | null;
  source: IncomeSource | null;
  transaction_date: ISODateString;
  note: string | null;
};

export type DashboardSummary = {
  month: YearMonthString;
  total_income: number;
  total_expense: number;
  net_balance: number;
  budget: DashboardBudgetSummary;
  recent_transactions: RecentTransaction[];
};

export type DashboardSummaryParams = {
  month?: YearMonthString;
};

export type SpendingByCategoryParams = {
  month?: YearMonthString;
};

export type SpendingByCategoryItem = {
  category: ExpenseCategory;
  total_amount: number;
  transaction_count: number;
  percent_of_total: number;
};

export type SpendingByCategoryResponse = {
  month: YearMonthString;
  total_expense: number;
  categories: SpendingByCategoryItem[];
};

export type MonthlyTrendParams = {
  months?: number;
};

export type MonthlyTrendItem = {
  month: YearMonthString;
  total_income: number;
  total_expense: number;
  net_balance: number;
};

export type MonthlyTrendResponse = {
  months: number;
  items: MonthlyTrendItem[];
};

export type RecommendationsParams = {
  month?: YearMonthString;
};

export type SpendingInsight = {
  type: string;
  severity: "info" | "warning" | "success" | "danger";
  title: string;
  message: string;
  category: ExpenseCategory | null;
  amount: number | null;
};

export type RecommendationsResponse = {
  month: YearMonthString;
  insights: SpendingInsight[];
};
