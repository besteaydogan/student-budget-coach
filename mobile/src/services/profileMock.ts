export type MockProfileOverview = {
  user: {
    fullName: string;
    email: string;
    plan: string;
  };
  monthlyBudget: {
    target: string;
    spent: string;
    usagePercent: number;
  };
  financialSummary: Array<{
    label: string;
    value: string;
  }>;
};

const mockProfileOverview: MockProfileOverview = {
  user: {
    fullName: "Hsd Hesap",
    email: "hsd@university.edu",
    plan: "Student Plan"
  },
  monthlyBudget: {
    target: "$1,800.00",
    spent: "$1,080.00",
    usagePercent: 60
  },
  financialSummary: [
    { label: "Total Income", value: "$2,400" },
    { label: "Total Expense", value: "$1,080" },
    { label: "Remaining", value: "$720" }
  ]
};

export function getMockProfileOverview(): MockProfileOverview {
  return mockProfileOverview;
}
