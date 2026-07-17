import { MaterialIcons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useLayoutEffect } from "react";
import {
  Image,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type DimensionValue
} from "react-native";
import { colors, fonts, spacing } from "../constants/theme";
import { routes } from "../navigation/routes";
import {
  formatInsightCurrency,
  insightsMock,
  type CategoryInsightMock,
  type InsightSeverity,
  type RecommendationMock,
  type SpendingAlertMock,
  type TrendSummaryMock
} from "../services/insightMock";
import type { RootStackParamList } from "../types/navigation";

type InsightsScreenProps = NativeStackScreenProps<RootStackParamList, "Insights">;

const profileImageUri =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuARCHjQNczN2vI7sOJDyuZpRmmX4jYe5I3GTTm7FhR9QPw5OTit92saIMgasX1DfEGGAXO6ybu56Z3XTEFeHOe0zdC4tpPhlQ414ettXTHyX3rm-5T80x1bl4chu7py4n14cs7GiRSWSMXYYKTgzaLkFHo96gT1zwFhWu9WtV46uwf4yOvhHajrW3g";

const severityMeta: Record<
  InsightSeverity,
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
  positive: {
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
  const isCompact = width < 400;
  const summary = insightsMock.monthly_summary;
  const spentPercent = Math.min(
    Math.round((summary.total_spent / summary.budget_limit) * 100),
    100
  );

  useLayoutEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, [navigation]);

  // TODO: Replace insightsMock with insightApi.getRecommendations,
  // getSpendingByCategory and getMonthlyTrend when real API integration is in scope.
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.screen}>
        <TopAppBar navigation={navigation} />
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            isCompact && styles.scrollContentCompact
          ]}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.content}>
            <View style={styles.pageHeader}>
              <Text style={styles.pageTitle}>Spending insights</Text>
              <Text style={styles.pageSubtitle}>
                Hello, {insightsMock.userName}. Here is what your money is
                telling us this month.
              </Text>
            </View>

            <MonthlySummaryCard
              isCompact={isCompact}
              spentPercent={spentPercent}
            />

            <TrendSummaryCard
              isCompact={isCompact}
              trend={insightsMock.trend_summary}
            />

            <View style={styles.section}>
              <View>
                <Text style={styles.sectionTitle}>Coach recommendations</Text>
                <Text style={styles.sectionSubtitle}>
                  Simple nudges based on your current mock spending pattern.
                </Text>
              </View>
              <View style={styles.recommendationList}>
                {insightsMock.recommendations.map((recommendation) => (
                  <InsightCard
                    key={recommendation.id}
                    navigation={navigation}
                    recommendation={recommendation}
                  />
                ))}
              </View>
            </View>

            <View style={styles.section}>
              <View>
                <Text style={styles.sectionTitle}>Category insights</Text>
                <Text style={styles.sectionSubtitle}>
                  A quick read on where habits are shifting.
                </Text>
              </View>
              <View style={styles.categoryGrid}>
                {insightsMock.category_insights.map((category) => (
                  <CategoryInsightCard category={category} key={category.id} />
                ))}
              </View>
            </View>

            <View style={styles.section}>
              <View>
                <Text style={styles.sectionTitle}>Spending alerts</Text>
                <Text style={styles.sectionSubtitle}>
                  Small checks that can prevent surprise budget pressure.
                </Text>
              </View>
              <View style={styles.alertList}>
                {insightsMock.spending_alerts.map((alert) => (
                  <SpendingAlertCard alert={alert} key={alert.id} />
                ))}
              </View>
            </View>
          </View>
        </ScrollView>
        <InsightsBottomNav navigation={navigation} />
      </View>
    </SafeAreaView>
  );
}

function TopAppBar({
  navigation
}: {
  navigation: InsightsScreenProps["navigation"];
}) {
  return (
    <View style={styles.topAppBar}>
      <Pressable
        accessibilityLabel="Menu"
        accessibilityRole="button"
        onPress={() => navigation.navigate(routes.dashboard)}
        style={({ pressed }) => [
          styles.topIconButton,
          pressed && styles.topIconPressed
        ]}
      >
        <MaterialIcons color={colors.primary} name="menu" size={25} />
      </Pressable>
      <Text style={styles.brandTitle}>BudgetWise</Text>
      <Pressable
        accessibilityLabel="Profile"
        accessibilityRole="button"
        onPress={() => navigation.navigate(routes.profile)}
        style={({ pressed }) => [
          styles.avatarButton,
          pressed && styles.topIconPressed
        ]}
      >
        <Image source={{ uri: profileImageUri }} style={styles.avatarImage} />
      </Pressable>
    </View>
  );
}

function MonthlySummaryCard({
  isCompact,
  spentPercent
}: {
  isCompact: boolean;
  spentPercent: number;
}) {
  const summary = insightsMock.monthly_summary;
  const changeIsDown = summary.spending_change_percent < 0;
  const changeLabel = `${Math.abs(summary.spending_change_percent)}% ${
    changeIsDown ? "lower" : "higher"
  } than last month`;

  return (
    <View style={styles.summaryCard}>
      <View style={styles.summaryAccent} />
      <View style={[styles.summaryTopRow, isCompact && styles.stackTopRow]}>
        <View style={styles.summaryTextWrap}>
          <Text style={styles.summaryKicker}>{summary.monthLabel}</Text>
          <Text adjustsFontSizeToFit numberOfLines={1} style={styles.summaryValue}>
            {formatInsightCurrency(summary.total_spent)}
          </Text>
          <Text style={styles.summaryLabel}>Total spent</Text>
        </View>
        <View style={styles.summaryBadge}>
          <MaterialIcons
            color={colors.primary}
            name={changeIsDown ? "trending-down" : "trending-up"}
            size={18}
          />
          <Text style={styles.summaryBadgeText}>{changeLabel}</Text>
        </View>
      </View>

      <View style={styles.progressBlock}>
        <View style={styles.progressMeta}>
          <Text style={styles.progressLabel}>Budget used</Text>
          <Text style={styles.progressPercent}>{spentPercent}%</Text>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${spentPercent}%` }]} />
        </View>
      </View>

      <View style={styles.summaryMetricRow}>
        <SummaryMetric
          label="Budget"
          value={formatInsightCurrency(summary.budget_limit)}
        />
        <SummaryMetric
          label="Remaining"
          tone="primary"
          value={formatInsightCurrency(summary.remaining_budget)}
        />
        <SummaryMetric
          label="Entries"
          value={String(summary.transaction_count)}
        />
      </View>
    </View>
  );
}

function SummaryMetric({
  label,
  tone = "default",
  value
}: {
  label: string;
  tone?: "default" | "primary";
  value: string;
}) {
  return (
    <View style={styles.metricItem}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text
        adjustsFontSizeToFit
        numberOfLines={1}
        style={[styles.metricValue, tone === "primary" && styles.primaryText]}
      >
        {value}
      </Text>
    </View>
  );
}

function TrendSummaryCard({
  isCompact,
  trend
}: {
  isCompact: boolean;
  trend: TrendSummaryMock;
}) {
  const amounts = trend.points.map((point) => point.amount);
  const maxAmount = Math.max(...amounts);

  return (
    <View style={styles.trendCard}>
      <View style={[styles.trendHeading, isCompact && styles.stackTopRow]}>
        <View style={styles.trendTitleWrap}>
          <Text style={styles.cardTitle}>{trend.title}</Text>
          <Text style={styles.cardDescription}>{trend.description}</Text>
        </View>
        <View style={styles.trendBadge}>
          <MaterialIcons
            color={colors.primary}
            name={trend.direction === "down" ? "south-east" : "north-east"}
            size={17}
          />
          <Text style={styles.trendBadgeText}>{trend.changeLabel}</Text>
        </View>
      </View>
      <View style={styles.barChart}>
        {trend.points.map((point) => {
          const barHeight = `${Math.max(
            (point.amount / maxAmount) * 100,
            14
          )}%` as DimensionValue;

          return (
            <View key={point.label} style={styles.barColumn}>
              <View style={styles.barTrack}>
                <View style={[styles.barFill, { height: barHeight }]} />
              </View>
              <Text numberOfLines={1} style={styles.barLabel}>
                {point.label.replace("Jul ", "")}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

function InsightCard({
  navigation,
  recommendation
}: {
  navigation: InsightsScreenProps["navigation"];
  recommendation: RecommendationMock;
}) {
  const meta = severityMeta[recommendation.severity];

  function handlePress() {
    if (recommendation.id === "budget-usage") {
      navigation.navigate(routes.budget);
      return;
    }

    if (recommendation.id === "log-reminder") {
      navigation.navigate(routes.addExpense);
    }
  }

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
            {recommendation.category}
          </Text>
        </View>
        <Text style={styles.insightTitle}>{recommendation.title}</Text>
        <Text style={styles.insightDescription}>{recommendation.description}</Text>
        {recommendation.actionLabel ? (
          <Pressable
            accessibilityRole="button"
            onPress={handlePress}
            style={({ pressed }) => [
              styles.textAction,
              pressed && styles.textActionPressed
            ]}
          >
            <Text style={styles.textActionLabel}>{recommendation.actionLabel}</Text>
            <MaterialIcons color={colors.primary} name="arrow-forward" size={16} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

function CategoryInsightCard({ category }: { category: CategoryInsightMock }) {
  const changeIsDown = category.changePercent < 0;

  return (
    <View style={styles.categoryCard}>
      <View style={styles.categoryHeader}>
        <View
          style={[
            styles.categoryIconWrap,
            { backgroundColor: category.surfaceColor }
          ]}
        >
          <MaterialIcons color={category.color} name={category.icon} size={20} />
        </View>
        <View style={styles.categoryChangePill}>
          <MaterialIcons
            color={changeIsDown ? colors.primary : colors.danger}
            name={changeIsDown ? "trending-down" : "trending-up"}
            size={15}
          />
          <Text
            style={[
              styles.categoryChangeText,
              !changeIsDown && styles.dangerText
            ]}
          >
            {Math.abs(category.changePercent)}%
          </Text>
        </View>
      </View>
      <Text numberOfLines={1} style={styles.categoryName}>
        {category.name}
      </Text>
      <Text adjustsFontSizeToFit numberOfLines={1} style={styles.categoryAmount}>
        {formatInsightCurrency(category.amount)}
      </Text>
      <Text style={styles.categoryNote}>{category.note}</Text>
    </View>
  );
}

function SpendingAlertCard({ alert }: { alert: SpendingAlertMock }) {
  const meta = severityMeta[alert.severity];

  return (
    <View style={styles.alertCard}>
      <View style={[styles.alertIconWrap, { backgroundColor: meta.surface }]}>
        <MaterialIcons color={meta.color} name={meta.icon} size={20} />
      </View>
      <View style={styles.alertTextWrap}>
        <Text style={styles.alertTitle}>{alert.title}</Text>
        <Text style={styles.alertDescription}>{alert.description}</Text>
      </View>
    </View>
  );
}

function InsightsBottomNav({
  navigation
}: {
  navigation: InsightsScreenProps["navigation"];
}) {
  const items: Array<{
    label: string;
    icon: keyof typeof MaterialIcons.glyphMap;
    route: keyof RootStackParamList;
    active?: boolean;
  }> = [
    { label: "Dashboard", icon: "dashboard", route: routes.dashboard },
    { label: "Add", icon: "add-circle", route: routes.add },
    { label: "Budget", icon: "account-balance-wallet", route: routes.budget },
    {
      label: "Insights",
      icon: "insights",
      route: routes.insights,
      active: true
    },
    { label: "Profile", icon: "person", route: routes.profile }
  ];

  return (
    <View style={styles.bottomNav}>
      {items.map((item) => (
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: Boolean(item.active) }}
          key={item.label}
          onPress={() => navigation.navigate(item.route)}
          style={({ pressed }) => [
            styles.navItem,
            item.active && styles.navItemActive,
            pressed && styles.navItemPressed
          ]}
        >
          <MaterialIcons
            color={item.active ? "#f6fff5" : colors.secondary}
            name={item.icon}
            size={22}
          />
          <Text
            numberOfLines={1}
            style={[styles.navLabel, item.active && styles.navLabelActive]}
          >
            {item.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { backgroundColor: colors.background, flex: 1 },
  screen: { flex: 1 },
  topAppBar: {
    alignItems: "center",
    backgroundColor: colors.background,
    elevation: 2,
    flexDirection: "row",
    justifyContent: "space-between",
    minHeight: 56,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    shadowColor: colors.text,
    shadowOffset: { height: 1, width: 0 },
    shadowOpacity: 0.08,
    shadowRadius: 5,
    zIndex: 2
  },
  topIconButton: {
    alignItems: "center",
    borderRadius: 999,
    height: 40,
    justifyContent: "center",
    width: 40
  },
  topIconPressed: { backgroundColor: colors.surfaceLow, opacity: 0.78 },
  brandTitle: {
    color: colors.primary,
    fontFamily: fonts.headline,
    fontSize: 24,
    fontWeight: "700",
    lineHeight: 32
  },
  avatarButton: {
    borderColor: colors.border,
    borderRadius: 999,
    borderWidth: 1,
    height: 40,
    overflow: "hidden",
    width: 40
  },
  avatarImage: { height: "100%", width: "100%" },
  scrollContent: {
    alignItems: "center",
    paddingBottom: 124,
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
  summaryTopRow: {
    alignItems: "flex-start",
    flexDirection: "row",
    gap: spacing.md,
    justifyContent: "space-between"
  },
  stackTopRow: {
    alignItems: "stretch",
    flexDirection: "column"
  },
  summaryTextWrap: { flex: 1, minWidth: 0 },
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
  summaryBadge: {
    alignItems: "center",
    backgroundColor: colors.primaryMuted,
    borderRadius: 999,
    flexDirection: "row",
    gap: 4,
    alignSelf: "flex-start",
    maxWidth: "100%",
    paddingHorizontal: 10,
    paddingVertical: 7
  },
  summaryBadgeText: {
    color: colors.primary,
    flexShrink: 1,
    fontFamily: fonts.label,
    fontSize: 11,
    fontWeight: "700",
    lineHeight: 15
  },
  progressBlock: { gap: spacing.sm },
  progressMeta: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between"
  },
  progressLabel: {
    color: colors.text,
    fontFamily: fonts.label,
    fontSize: 13,
    fontWeight: "700",
    lineHeight: 18
  },
  progressPercent: {
    color: colors.primary,
    fontFamily: fonts.label,
    fontSize: 13,
    fontWeight: "700",
    lineHeight: 18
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
  summaryMetricRow: {
    borderTopColor: colors.surfaceLow,
    borderTopWidth: 1,
    flexDirection: "row",
    gap: spacing.sm,
    paddingTop: spacing.md
  },
  metricItem: { flex: 1, minWidth: 0 },
  metricLabel: {
    color: colors.muted,
    fontFamily: fonts.body,
    fontSize: 11,
    lineHeight: 16
  },
  metricValue: {
    color: colors.text,
    fontFamily: fonts.label,
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 20,
    marginTop: 2
  },
  primaryText: { color: colors.primary },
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
  trendHeading: {
    alignItems: "flex-start",
    flexDirection: "row",
    gap: spacing.md,
    justifyContent: "space-between"
  },
  trendTitleWrap: { flex: 1, minWidth: 0 },
  cardTitle: {
    color: colors.text,
    fontFamily: fonts.headline,
    fontSize: 18,
    fontWeight: "700",
    lineHeight: 24
  },
  cardDescription: {
    color: colors.muted,
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 4
  },
  trendBadge: {
    alignItems: "center",
    backgroundColor: colors.primaryMuted,
    borderRadius: 999,
    flexDirection: "row",
    gap: 4,
    alignSelf: "flex-start",
    maxWidth: "100%",
    paddingHorizontal: 9,
    paddingVertical: 7
  },
  trendBadgeText: {
    color: colors.primary,
    flexShrink: 1,
    fontFamily: fonts.label,
    fontSize: 10,
    fontWeight: "700",
    lineHeight: 14
  },
  barChart: {
    alignItems: "flex-end",
    flexDirection: "row",
    gap: 8,
    height: 132
  },
  barColumn: {
    alignItems: "center",
    flex: 1,
    gap: 7,
    height: "100%",
    justifyContent: "flex-end",
    minWidth: 0
  },
  barTrack: {
    backgroundColor: colors.surfaceLow,
    borderRadius: 999,
    flex: 1,
    justifyContent: "flex-end",
    overflow: "hidden",
    width: "100%"
  },
  barFill: {
    backgroundColor: colors.primary,
    borderRadius: 999,
    minHeight: 16,
    width: "100%"
  },
  barLabel: {
    color: colors.muted,
    fontFamily: fonts.body,
    fontSize: 10,
    lineHeight: 14,
    textAlign: "center"
  },
  section: { gap: spacing.md },
  sectionTitle: {
    color: colors.text,
    fontFamily: fonts.headline,
    fontSize: 18,
    fontWeight: "700",
    lineHeight: 24
  },
  sectionSubtitle: {
    color: colors.muted,
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 2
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
  },
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  },
  categoryCard: {
    backgroundColor: colors.surface,
    borderColor: "#e2e8f0",
    borderRadius: 8,
    borderWidth: 1,
    flexBasis: "48%",
    flexGrow: 1,
    gap: spacing.sm,
    minWidth: 136,
    padding: spacing.md
  },
  categoryHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between"
  },
  categoryIconWrap: {
    alignItems: "center",
    borderRadius: 999,
    height: 38,
    justifyContent: "center",
    width: 38
  },
  categoryChangePill: {
    alignItems: "center",
    backgroundColor: colors.surfaceLow,
    borderRadius: 999,
    flexDirection: "row",
    gap: 2,
    paddingHorizontal: 7,
    paddingVertical: 4
  },
  categoryChangeText: {
    color: colors.primary,
    fontFamily: fonts.label,
    fontSize: 11,
    fontWeight: "700",
    lineHeight: 15
  },
  dangerText: { color: colors.danger },
  categoryName: {
    color: colors.text,
    fontFamily: fonts.label,
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 20
  },
  categoryAmount: {
    color: colors.text,
    fontFamily: fonts.label,
    fontSize: 16,
    fontWeight: "700",
    lineHeight: 22
  },
  categoryNote: {
    color: colors.muted,
    fontFamily: fonts.body,
    fontSize: 11,
    lineHeight: 16
  },
  alertList: { gap: spacing.sm },
  alertCard: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: "#e2e8f0",
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    gap: 12,
    minHeight: 76,
    padding: 14
  },
  alertIconWrap: {
    alignItems: "center",
    borderRadius: 999,
    height: 40,
    justifyContent: "center",
    width: 40
  },
  alertTextWrap: { flex: 1, minWidth: 0 },
  alertTitle: {
    color: colors.text,
    fontFamily: fonts.label,
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 20
  },
  alertDescription: {
    color: colors.muted,
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 2
  },
  bottomNav: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    borderWidth: 1,
    bottom: 0,
    elevation: 8,
    flexDirection: "row",
    justifyContent: "space-around",
    left: 0,
    paddingBottom: Platform.OS === "ios" ? 18 : 12,
    paddingHorizontal: 4,
    paddingTop: 10,
    position: "absolute",
    right: 0,
    shadowColor: colors.text,
    shadowOffset: { height: -2, width: 0 },
    shadowOpacity: 0.12,
    shadowRadius: 10
  },
  navItem: {
    alignItems: "center",
    borderRadius: 12,
    flex: 1,
    gap: 3,
    justifyContent: "center",
    maxWidth: 62,
    minHeight: 52,
    paddingHorizontal: 3,
    paddingVertical: 5
  },
  navItemActive: {
    backgroundColor: colors.primaryContainer,
    borderRadius: 999,
    maxWidth: 64,
    transform: [{ translateY: -8 }]
  },
  navItemPressed: { opacity: 0.72, transform: [{ scale: 0.96 }] },
  navLabel: {
    color: colors.secondary,
    fontFamily: fonts.label,
    fontSize: 9,
    fontWeight: "500",
    lineHeight: 12
  },
  navLabelActive: { color: "#f6fff5", fontWeight: "700" }
});
