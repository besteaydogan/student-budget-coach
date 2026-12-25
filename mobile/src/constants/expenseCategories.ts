import type { MaterialIcons } from "@expo/vector-icons";
import type { ExpenseCategory } from "../types/api";

export type ExpenseCategoryOption = {
  label: string;
  value: ExpenseCategory;
  icon: keyof typeof MaterialIcons.glyphMap;
};

export const expenseCategories: ExpenseCategoryOption[] = [
  { label: "Food", value: "food", icon: "restaurant" },
  { label: "Transport", value: "transport", icon: "commute" },
  { label: "Social", value: "social", icon: "celebration" },
  { label: "Bills", value: "bills", icon: "receipt-long" },
  { label: "Education", value: "education", icon: "school" },
  { label: "Rent", value: "rent", icon: "home" },
  { label: "Groceries", value: "groceries", icon: "local-grocery-store" },
  { label: "Other", value: "other", icon: "more-horiz" }
];
