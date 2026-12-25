import type { MaterialIcons } from "@expo/vector-icons";
import type { IncomeSource } from "../types/api";

export type IncomeType = {
  label: string;
  value: IncomeSource;
  icon: keyof typeof MaterialIcons.glyphMap;
};

export const incomeTypes: IncomeType[] = [
  { label: "Allowance", value: "allowance", icon: "card-giftcard" },
  { label: "Scholarship", value: "scholarship", icon: "school" },
  { label: "Part-time Job", value: "part_time_job", icon: "work" },
  { label: "Freelance", value: "freelance", icon: "laptop-mac" },
  { label: "Family Support", value: "family_support", icon: "volunteer-activism" },
  { label: "Other", value: "other", icon: "category" }
];
