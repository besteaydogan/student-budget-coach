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
import { MonthlyTrendChart } from "../components/MonthlyTrendChart";
import { EmptyState, ErrorState, LoadingState } from "../components/StateViews";
import { TopAppBar } from "../components/TopAppBar";
import { getExpenseCategory } from "../constants/expenseCategories";
import { colors, fonts, spacing } from "../constants/theme";
import {
  useMonthlyTrend,
  useRecommendations,
  useSpendingByCategory
} from "../hooks/useMonthlyData";
import { usePullToRefresh } from "../hooks/usePullToRefresh";
import { routes } from "../navigation/routes";
import type { SpendingByCategoryResponse, SpendingInsight } from "../types/api";
import type { MainTabScreenProps } from "../types/navigation";
import { formatMonth, getLocalMonth } from "../utils/date";
import { formatCurrency } from "../utils/money";

const TREND_MONTHS = 6;

/** Insights about the budget link to the budget screen. */
const budgetInsightTypes = new Set(["budget_warning", "budget_exceeded"]);

type InsightsScreenProps = MainTabScreenProps<"Insights">;

const severityMeta: Record<
  SpendingInsight["severity"],
  {
    icon: keyof typeof MaterialIcons.glyphMap;
    color: string;
    surface: string;
    label: string;
  }
> = {
  danger: {
    color: colors.danger,
    icon: "error-outline",
    label: "Action",
    surface: colors.dangerSurface
  },
  info: {
    color: colors.secondary,
    icon: "tips-and-updates",
    label: "Tip",
    surface: "#dae2fd"
  },
  success: {
    color: colors.primary,
    icon: "check-circle",
    label: "Good",
    surface: colors.primaryMuted
  },
  warning: {
    color: "#8a5a00",
    icon: "warning-amber",
    label: "Watch",
    surface: "#fff3d6"
  }
};

export function InsightsScreen({ navigation }: InsightsScreenProps) {
  const { width } = useWindowDimensions();
  const month = getLocalMonth();
  const spending = useSpendingByCategory(month);
  const trend = useMonthlyTrend(TREND_MONTHS);
  const recommendations = useRecommendations(month);
  const refresh = () =>
    Promise.all([spending.refetch(), trend.refetch(), recommendations.refetch()]);
  const pull = usePullToRefresh(refresh);
  const error = spending.error ?? trend.error ?? recommendations.error;

  function renderContent() {
    if (!spending.data || !trend.data || !recommendations.data) {
      return error ? (
        <ErrorState message={error.message} onRetry={() => void refresh()} />
      ) : (
        <LoadingState />
      );
    }

    const { categories } = spending.data;
    const { insights } = recommendations.data;
    const hasRecords = trend.data.items.some(
      (item) => item.total_income > 0 || item.total_expense > 0
    );

    if (!hasRecords && categories.length === 0) {
      return (
        <EmptyState
          action={{
            label: "Add expense",
            onPress: () => navigation.navigate(routes.addExpense)
          }}
          icon="insights"
          message="Record a few expenses and incomes, and your spending patterns appear here."
          title="Not enough data yet"
        />
      );
    }

    return (
      <>
        <MonthlySummaryCard spending={spending.data} />

        <View style={styles.trendCard}>
          <Text style={styles.cardTitle}>Income and expenses by month</Text>
          <MonthlyTrendChart items={trend.data.items} />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Coach recommendations</Text>
          {insights.length > 0 ? (
            <View style={styles.recommendationList}>
              {insights.map((insight, index) => (
                <InsightCard
                  insight={insight}
                  key={`${insight.type}-${index}`}
                  onViewBudget={() => navigation.navigate(routes.budget)}
                />
              ))}
            </View>
          ) : (
            <Text style={styles.pageSubtitle}>
              Nothing to point out for this month yet.
            </Text>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Spending by category</Text>
          {categories.length > 0 ? (
            <CategorySpendingGrid categories={categories} />
          ) : (
            <Text style={styles.pageSubtitle}>
              No expenses recorded this month.
            </Text>
          )}
        </View>
      </>
    );
  }

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.safeArea}>
      <View style={styles.screen}>
        <TopAppBar />
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            width < 400 && styles.scrollContentCompact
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
            <View style={styles.pageHeader}>
              <Text style={styles.pageTitle}>Spending insights</Text>
              <Text style={styles.pageSubtitle}>
                Here is what your money is telling you this month.
              </Text>
            </View>

            {renderContent()}
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

function MonthlySummaryCard({
  spending
}: {
  spending: SpendingByCategoryResponse;
}) {
  const entries = spending.categories.reduce(
    (total, item) => total + item.transaction_count,
    0
  );

  return (
    <View style={styles.summaryCard}>
      <View style={styles.summaryAccent} />
      <View>
        <Text style={styles.summaryKicker}>{formatMonth(spending.month)}</Text>
        <Text adjustsFontSizeToFit numberOfLines={1} style={styles.summaryValue}>
          {formatCurrency(spending.total_expense)}
        </Text>
        <Text style={styles.summaryLabel}>
          Total spent in {entries} {entries === 1 ? "expense" : "expenses"}
        </Text>
      </View>
    </View>
  );
}

function InsightCard({
  insight,
  onViewBudget
}: {
  insight: SpendingInsight;
  onViewBudget: () => void;
}) {
  // An unknown severity from a newer API is shown as plain information.
  const meta = severityMeta[insight.severity] ?? severityMeta.info;
  const details = [
    insight.category ? getExpenseCategory(insight.category).label : null,
    insight.amount === null ? null : formatCurrency(insight.amount)
  ].filter(Boolean);

  return (
    <View style={[styles.insightCard, { borderLeftColor: meta.color }]}>
      <View style={[styles.insightIconWrap, { backgroundColor: meta.surface }]}>
        <MaterialIcons color={meta.color} name={meta.icon} size={21} />
      </View>
      <View style={styles.insightContent}>
        <View style={styles.insightMetaRow}>
          <Text style={[styles.severityLabel, { color: meta.color }]}>
            {meta.label}
          </Text>
          <Text numberOfLines={1} style={styles.categoryLabel}>
            {details.join(" · ")}
          </Text>
        </View>
        <Text style={styles.insightTitle}>{insight.title}</Text>
        <Text style={styles.insightDescription}>{insight.message}</Text>
        {budgetInsightTypes.has(insight.type) ? (
          <Pressable
            accessibilityRole="button"
            hitSlop={8}
            onPress={onViewBudget}
            style={({ pressed }) => [
              styles.textAction,
              pressed && styles.textActionPressed
            ]}
          >
            <Text style={styles.textActionLabel}>View budget</Text>
            <MaterialIcons color={colors.primary} name="arrow-forward" size={16} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { backgroundColor: colors.background, flex: 1 },
  screen: { flex: 1 },
  scrollContent: {
    alignItems: "center",
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.md,
    paddingTop: 20
  },
  scrollContentCompact: { paddingHorizontal: 12 },
  content: {
    alignSelf: "stretch",
    gap: spacing.lg,
    maxWidth: 448,
    width: "100%"
  },
  pageHeader: { gap: 4 },
  pageTitle: {
    color: colors.text,
    fontFamily: fonts.headline,
    fontSize: 24,
    fontWeight: "700",
    lineHeight: 32
  },
  pageSubtitle: {
    color: colors.muted,
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 20
  },
  summaryCard: {
    backgroundColor: colors.surface,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    borderWidth: 1,
    elevation: 4,
    gap: 18,
    overflow: "hidden",
    padding: 20,
    shadowColor: colors.text,
    shadowOffset: { height: 4, width: 0 },
    shadowOpacity: 0.1,
    shadowRadius: 12
  },
  summaryAccent: {
    backgroundColor: colors.primaryContainer,
    borderRadius: 999,
    height: 120,
    opacity: 0.1,
    position: "absolute",
    right: -38,
    top: -38,
    width: 120
  },
  summaryKicker: {
    color: colors.muted,
    fontFamily: fonts.label,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.8,
    lineHeight: 16,
    textTransform: "uppercase"
  },
  summaryValue: {
    color: colors.primary,
    fontFamily: fonts.headlineStrong,
    fontSize: 32,
    fontWeight: "800",
    lineHeight: 40,
    marginTop: 2
  },
  summaryLabel: {
    color: colors.muted,
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 16
  },
  trendCard: {
    backgroundColor: colors.surface,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    borderWidth: 1,
    elevation: 2,
    gap: spacing.lg,
    padding: 20,
    shadowColor: colors.text,
    shadowOffset: { height: 2, width: 0 },
    shadowOpacity: 0.06,
    shadowRadius: 8
  },
  cardTitle: {
    color: colors.text,
    fontFamily: fonts.headline,
    fontSize: 18,
    fontWeight: "700",
    lineHeight: 24
  },
  section: { gap: spacing.md },
  sectionTitle: {
    color: colors.text,
    fontFamily: fonts.headline,
    fontSize: 18,
    fontWeight: "700",
    lineHeight: 24
  },
  recommendationList: { gap: spacing.sm },
  insightCard: {
    alignItems: "flex-start",
    backgroundColor: colors.surface,
    borderColor: "#e2e8f0",
    borderLeftWidth: 4,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    gap: 12,
    padding: 14
  },
  insightIconWrap: {
    alignItems: "center",
    borderRadius: 999,
    height: 42,
    justifyContent: "center",
    width: 42
  },
  insightContent: { flex: 1, minWidth: 0 },
  insightMetaRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.sm,
    marginBottom: 4
  },
  severityLabel: {
    fontFamily: fonts.label,
    fontSize: 11,
    fontWeight: "700",
    lineHeight: 15,
    textTransform: "uppercase"
  },
  categoryLabel: {
    color: colors.muted,
    flexShrink: 1,
    fontFamily: fonts.body,
    fontSize: 11,
    lineHeight: 15
  },
  insightTitle: {
    color: colors.text,
    fontFamily: fonts.label,
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 20
  },
  insightDescription: {
    color: colors.muted,
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 3
  },
  textAction: {
    alignItems: "center",
    alignSelf: "flex-start",
    borderRadius: 8,
    flexDirection: "row",
    gap: 4,
    marginTop: spacing.sm,
    minHeight: 32,
    paddingRight: spacing.sm
  },
  textActionPressed: { opacity: 0.68 },
  textActionLabel: {
    color: colors.primary,
    fontFamily: fonts.label,
    fontSize: 12,
    fontWeight: "700",
    lineHeight: 16
  }
});
