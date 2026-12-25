import { MaterialIcons } from "@expo/vector-icons";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CategorySpendingGrid } from "../components/CategorySpendingGrid";
import { EmptyState, ErrorState, LoadingState } from "../components/StateViews";
import { TopAppBar } from "../components/TopAppBar";
import { TransactionRow } from "../components/TransactionRow";
import { strings } from "../constants/strings";
import { colors, fonts, spacing } from "../constants/theme";
import {
  useDashboardSummary,
  useProfile,
  useSpendingByCategory
} from "../hooks/useMonthlyData";
import { usePullToRefresh } from "../hooks/usePullToRefresh";
import { routes } from "../navigation/routes";
import type { DashboardBudgetSummary, RecentTransaction } from "../types/api";
import type { MainTabScreenProps } from "../types/navigation";
import { getDaysUntilNextMonth, getLocalMonth, formatMonth } from "../utils/date";
import { formatCurrency, formatPercent } from "../utils/money";

type DashboardScreenProps = MainTabScreenProps<"Dashboard">;

export function DashboardScreen({ navigation }: DashboardScreenProps) {
  const { width } = useWindowDimensions();
  const isCompact = width < 360;
  const month = getLocalMonth();
  const summaryQuery = useDashboardSummary(month);
  const categoriesQuery = useSpendingByCategory(month);
  const profileQuery = useProfile();
  const refresh = () =>
    Promise.all([
      summaryQuery.refetch(),
      categoriesQuery.refetch(),
      profileQuery.refetch()
    ]);
  const pull = usePullToRefresh(refresh);
  const summary = summaryQuery.data;
  const userName = profileQuery.data?.full_name;

  function openTransaction(transaction: RecentTransaction) {
    navigation.navigate(
      transaction.type === "income" ? routes.addIncome : routes.addExpense,
      { transaction }
    );
  }

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.safeArea}>
      <View style={styles.screen}>
        <TopAppBar />
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            isCompact && styles.scrollContentCompact
          ]}
          refreshControl={
            <RefreshControl
              onRefresh={pull.onRefresh}
              refreshing={pull.refreshing}
              tintColor={colors.primary}
            />
          }
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.content}>
            <View style={styles.greetingBlock}>
              <Text numberOfLines={1} style={styles.greeting}>
                {userName
                  ? strings.dashboard.greeting(userName)
                  : strings.dashboard.greetingNoName}
              </Text>
              <Text style={styles.statementDate}>{formatMonth(month)}</Text>
            </View>

            {summary ? (
              <BalanceCard
                balance={summary.net_balance}
                expense={summary.total_expense}
                income={summary.total_income}
              />
            ) : null}

            <View style={[styles.quickActions, isCompact && styles.quickActionsCompact]}>
              <QuickActionButton
                icon="remove-circle"
                label={strings.common.addExpense}
                onPress={() => navigation.navigate(routes.addExpense)}
              />
              <QuickActionButton
                icon="add-circle"
                label={strings.common.addIncome}
                onPress={() => navigation.navigate(routes.addIncome)}
                variant="secondary"
              />
            </View>

            {summary ? (
              <>
                <BudgetProgressCard
                  budget={summary.budget}
                  onSetBudget={() => navigation.navigate(routes.budget)}
                />

                {summary.recent_transactions.length === 0 ? (
                  <EmptyState
                    icon="receipt-long"
                    message={strings.dashboard.emptyMessage}
                    title={strings.dashboard.emptyTitle}
                  />
                ) : (
                  <>
                    {summary.total_expense > 0 ? (
                      <View style={styles.section}>
                        <SectionHeading
                          linkLabel={strings.tabs.insights}
                          onPress={() => navigation.navigate(routes.insights)}
                          title={strings.dashboard.categories}
                        />
                        {categoriesQuery.data ? (
                          <CategorySpendingGrid
                            categories={categoriesQuery.data.categories}
                          />
                        ) : categoriesQuery.error ? (
                          <ErrorState
                            message={categoriesQuery.error.message}
                            onRetry={() => void categoriesQuery.refetch()}
                          />
                        ) : (
                          <LoadingState />
                        )}
                      </View>
                    ) : null}

                    <View style={styles.section}>
                      <SectionHeading
                        linkLabel={strings.dashboard.seeAll}
                        onPress={() => navigation.navigate(routes.transactions)}
                        title={strings.dashboard.recent}
                      />
                      <View style={styles.transactionList}>
                        {summary.recent_transactions.map((transaction) => (
                          <TransactionRow
                            key={transaction.id}
                            onPress={() => openTransaction(transaction)}
                            transaction={transaction}
                          />
                        ))}
                      </View>
                    </View>
                  </>
                )}
              </>
            ) : summaryQuery.error ? (
              <ErrorState
                message={summaryQuery.error.message}
                onRetry={() => void refresh()}
              />
            ) : (
              <LoadingState />
            )}
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

function SectionHeading({
  linkLabel,
  onPress,
  title
}: {
  linkLabel: string;
  onPress: () => void;
  title: string;
}) {
  return (
    <View style={styles.sectionHeadingRow}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Pressable
        accessibilityRole="button"
        hitSlop={12}
        onPress={onPress}
        style={({ pressed }) => pressed && styles.linkPressed}
      >
        <Text style={styles.sectionLink}>{linkLabel}</Text>
      </Pressable>
    </View>
  );
}

function BalanceCard({
  balance,
  expense,
  income
}: {
  balance: number;
  expense: number;
  income: number;
}) {
  return (
    <View style={styles.balanceCard}>
      <View style={styles.balanceAccent} />
      <Text style={styles.balanceKicker}>{strings.dashboard.balance}</Text>
      <Text
        adjustsFontSizeToFit
        numberOfLines={1}
        style={[styles.balanceValue, balance < 0 && styles.dangerText]}
      >
        {formatCurrency(balance)}
      </Text>
      <View style={styles.balanceSplit}>
        <SummaryMetric
          icon="arrow-downward"
          label={strings.common.income}
          value={formatCurrency(income)}
        />
        <SummaryMetric
          icon="arrow-upward"
          label={strings.common.expenses}
          tone="danger"
          value={formatCurrency(expense)}
        />
      </View>
    </View>
  );
}

function SummaryMetric({
  icon,
  label,
  tone = "primary",
  value
}: {
  icon: keyof typeof MaterialIcons.glyphMap;
  label: string;
  tone?: "primary" | "danger";
  value: string;
}) {
  const iconColor = tone === "danger" ? colors.danger : colors.primary;

  return (
    <View style={styles.summaryMetric}>
      <View style={styles.summaryMetricLabelRow}>
        <MaterialIcons color={iconColor} name={icon} size={16} />
        <Text style={styles.summaryMetricLabel}>{label}</Text>
      </View>
      <Text adjustsFontSizeToFit numberOfLines={1} style={styles.summaryMetricValue}>
        {value}
      </Text>
    </View>
  );
}

function QuickActionButton({
  icon,
  label,
  onPress,
  variant = "primary"
}: {
  icon: keyof typeof MaterialIcons.glyphMap;
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary";
}) {
  const isSecondary = variant === "secondary";

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.quickActionButton,
        isSecondary && styles.quickActionSecondary,
        pressed && styles.quickActionPressed
      ]}
    >
      <MaterialIcons
        color={isSecondary ? colors.primary : colors.surface}
        name={icon}
        size={20}
      />
      <Text
        numberOfLines={1}
        style={[
          styles.quickActionLabel,
          isSecondary && styles.quickActionLabelSecondary
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

function BudgetProgressCard({
  budget,
  onSetBudget
}: {
  budget: DashboardBudgetSummary;
  onSetBudget: () => void;
}) {
  if (budget.target_amount <= 0) {
    return (
      <View style={styles.progressCard}>
        <View>
          <Text style={styles.progressTitle}>{strings.dashboard.budgetTitle}</Text>
          <Text style={styles.progressSubtitle}>
            {strings.dashboard.budgetPrompt}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          hitSlop={12}
          onPress={onSetBudget}
          style={({ pressed }) => pressed && styles.linkPressed}
        >
          <Text style={styles.sectionLink}>{strings.dashboard.setBudget}</Text>
        </Pressable>
      </View>
    );
  }

  const isOver = budget.remaining_amount < 0;
  const usagePercent = Math.round(budget.usage_percent);

  return (
    <View style={styles.progressCard}>
      <View style={styles.progressHeader}>
        <View style={styles.progressTitleWrap}>
          <Text style={styles.progressTitle}>{strings.dashboard.budgetTitle}</Text>
          <Text style={styles.progressSubtitle}>
            {strings.dashboard.budgetUsage(
              formatPercent(usagePercent),
              formatCurrency(budget.target_amount)
            )}
          </Text>
        </View>
        <Text
          adjustsFontSizeToFit
          numberOfLines={1}
          style={[styles.progressRemaining, isOver && styles.dangerText]}
        >
          {isOver
            ? strings.dashboard.over(formatCurrency(-budget.remaining_amount))
            : strings.dashboard.left(formatCurrency(budget.remaining_amount))}
        </Text>
      </View>
      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressFill,
            isOver && styles.progressFillDanger,
            { width: `${Math.min(usagePercent, 100)}%` }
          ]}
        />
      </View>
      <View style={styles.progressFooter}>
        <Text style={styles.progressFootnote}>
          {strings.dashboard.spent(formatCurrency(budget.spent_amount))}
        </Text>
        <Text style={styles.progressFootnote}>
          {strings.dashboard.resets(getDaysUntilNextMonth())}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.background,
    flex: 1
  },
  screen: {
    flex: 1
  },
  scrollContent: {
    alignItems: "center",
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.md,
    paddingTop: 20
  },
  scrollContentCompact: {
    paddingHorizontal: 12
  },
  content: {
    gap: spacing.lg,
    maxWidth: 448,
    width: "100%"
  },
  greetingBlock: {
    gap: 2
  },
  greeting: {
    color: colors.text,
    fontFamily: fonts.headline,
    fontSize: 20,
    fontWeight: "700",
    lineHeight: 28
  },
  statementDate: {
    color: colors.muted,
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 16
  },
  balanceCard: {
    backgroundColor: colors.surface,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    borderWidth: 1,
    gap: spacing.sm,
    overflow: "hidden",
    padding: 20,
    shadowColor: colors.text,
    shadowOffset: { height: 4, width: 0 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4
  },
  balanceAccent: {
    backgroundColor: colors.primaryContainer,
    borderRadius: 999,
    height: 92,
    opacity: 0.12,
    position: "absolute",
    right: -28,
    top: -30,
    width: 92
  },
  balanceKicker: {
    color: colors.muted,
    fontFamily: fonts.label,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.8,
    lineHeight: 16,
  },
  balanceValue: {
    color: colors.primary,
    fontFamily: fonts.headlineStrong,
    fontSize: 32,
    fontWeight: "800",
    lineHeight: 40
  },
  balanceSplit: {
    borderTopColor: colors.surfaceLow,
    borderTopWidth: 1,
    flexDirection: "row",
    gap: spacing.md,
    marginTop: spacing.sm,
    paddingTop: spacing.md
  },
  summaryMetric: {
    flex: 1,
    gap: 4,
    minWidth: 0
  },
  summaryMetricLabelRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 4
  },
  summaryMetricLabel: {
    color: colors.muted,
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 16
  },
  summaryMetricValue: {
    color: colors.text,
    fontFamily: fonts.label,
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 20
  },
  quickActions: {
    flexDirection: "row",
    gap: spacing.md
  },
  quickActionsCompact: {
    gap: spacing.sm
  },
  quickActionButton: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderColor: colors.primary,
    borderRadius: 8,
    borderWidth: 2,
    flex: 1,
    flexDirection: "row",
    gap: spacing.sm,
    justifyContent: "center",
    minHeight: 48,
    minWidth: 0,
    paddingHorizontal: spacing.sm,
    paddingVertical: 10
  },
  quickActionSecondary: {
    backgroundColor: "transparent"
  },
  quickActionPressed: {
    opacity: 0.76,
    transform: [{ scale: 0.98 }]
  },
  quickActionLabel: {
    color: colors.surface,
    flexShrink: 1,
    fontFamily: fonts.label,
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 20
  },
  quickActionLabelSecondary: {
    color: colors.primary
  },
  progressCard: {
    backgroundColor: colors.surface,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    borderWidth: 1,
    gap: spacing.md,
    padding: 20,
    shadowColor: colors.text,
    shadowOffset: { height: 2, width: 0 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2
  },
  progressHeader: {
    alignItems: "flex-end",
    flexDirection: "row",
    gap: spacing.md,
    justifyContent: "space-between"
  },
  progressTitleWrap: {
    flex: 1,
    minWidth: 0
  },
  progressTitle: {
    color: colors.text,
    fontFamily: fonts.label,
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 20
  },
  progressSubtitle: {
    color: colors.muted,
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 16,
    marginTop: 2
  },
  progressRemaining: {
    color: colors.primary,
    flexShrink: 1,
    fontFamily: fonts.label,
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 20,
    maxWidth: 150,
    textAlign: "right"
  },
  progressTrack: {
    backgroundColor: colors.surfaceLow,
    borderRadius: 999,
    height: 12,
    overflow: "hidden"
  },
  progressFill: {
    backgroundColor: colors.primary,
    borderRadius: 999,
    height: "100%"
  },
  progressFillDanger: {
    backgroundColor: colors.danger
  },
  dangerText: {
    color: colors.danger
  },
  progressFooter: {
    flexDirection: "row",
    gap: spacing.sm,
    justifyContent: "space-between"
  },
  progressFootnote: {
    color: colors.muted,
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 16
  },
  section: {
    gap: spacing.md
  },
  sectionHeadingRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between"
  },
  sectionTitle: {
    color: colors.text,
    fontFamily: fonts.headline,
    fontSize: 18,
    fontWeight: "700",
    lineHeight: 24
  },
  sectionLink: {
    color: colors.primary,
    fontFamily: fonts.label,
    fontSize: 12,
    fontWeight: "700",
    lineHeight: 16
  },
  linkPressed: {
    opacity: 0.7
  },
  transactionList: {
    gap: spacing.sm
  }
});
