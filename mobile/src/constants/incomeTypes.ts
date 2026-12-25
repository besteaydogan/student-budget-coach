import type { MaterialIcons } from "@expo/vector-icons";
import type { IncomeSource } from "../types/api";
import { strings } from "./strings";

export type IncomeType = {
  label: string;
  value: IncomeSource;
  icon: keyof typeof MaterialIcons.glyphMap;
};

export const incomeTypes: IncomeType[] = [
  { label: strings.incomeTypes.allowance, value: "allowance", icon: "card-giftcard" },
  { label: strings.incomeTypes.scholarship, value: "scholarship", icon: "school" },
  { label: strings.incomeTypes.part_time_job, value: "part_time_job", icon: "work" },
  { label: strings.incomeTypes.freelance, value: "freelance", icon: "laptop-mac" },
  { label: strings.incomeTypes.family_support, value: "family_support", icon: "volunteer-activism" },
  { label: strings.incomeTypes.other, value: "other", icon: "category" }
];
