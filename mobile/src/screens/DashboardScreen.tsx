import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { MaterialIcons } from "@expo/vector-icons";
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
  useWindowDimensions
} from "react-native";
import { colors, fonts, spacing } from "../constants/theme";
import { routes } from "../navigation/routes";
import {
  dashboardMock,
  formatCurrency,
  type DashboardCategorySpending,
  type DashboardTransaction
} from "../services/dashboardMock";
import type { RootStackParamList } from "../types/navigation";

type DashboardScreenProps = NativeStackScreenProps<
  RootStackParamList,
  "Dashboard"
>;

const profileImageUri =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuARCHjQNczN2vI7sOJDyuZpRmmX4jYe5I3GTTm7FhR9QAGtMyTE-7LCrKFW9k8JDwc_hl_9Q_42Fkw9cBWKC64v2FIV12kD-MviyhmbYR9QPw5OTit92saIMgasX1DfEGGAXO6ybu56Z3XTEFeHOe0zdC4tpPhlQ414ettXTHyX3rm-5T80x1bl4chu7py4n14cs7GiRSWSMXYYKTgzaLkFHo96gT1zwFhWu9WtV46uwf4yOvhHajrW3g";

export function DashboardScreen({ navigation }: DashboardScreenProps) {
  const { width } = useWindowDimensions();
  const isCompact = width < 360;
  const summary = dashboardMock;

  useLayoutEffect(() => {
    navigation.setOptions({
      headerShown: false
    });
  }, [navigation]);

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
            <View style={styles.greetingBlock}>
              <Text style={styles.greeting}>Hello, {summary.userName}</Text>
              <Text style={styles.statementDate}>{summary.statementDate}</Text>
            </View>

            <BalanceCard
              income={summary.total_income}
              expense={summary.total_expense}
              remaining={summary.remaining_budget}
            />

            <View style={[styles.quickActions, isCompact && styles.quickActionsCompact]}>
              <QuickActionButton
                icon="remove-circle"
                label="Add Expense"
                onPress={() => navigation.navigate(routes.addExpense)}
              />
              <QuickActionButton
                icon="add-circle"
                label="Add Income"
                onPress={() => navigation.navigate(routes.addIncome)}
                variant="secondary"
              />
            </View>

            <BudgetProgressCard
              budget={summary.monthly_budget}
              expense={summary.total_expense}
              remaining={summary.remaining_budget}
              resetLabel={summary.resetLabel}
              usagePercent={summary.budget_usage_percent}
            />

            <View style={styles.section}>
              <View style={styles.sectionHeadingRow}>
                <Text style={styles.sectionTitle}>Spending by Category</Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => navigation.navigate(routes.insights)}
                  style={({ pressed }) => pressed && styles.linkPressed}
                >
                  <Text style={styles.sectionLink}>Insights</Text>
                </Pressable>
              </View>
              <View style={styles.categoryGrid}>
                {summary.spending_by_category.map((category) => (
                  <CategorySpendingCard
                    category={category}
                    key={category.name}
                  />
                ))}
              </View>
            </View>

            <View style={styles.section}>
              <View style={styles.sectionHeadingRow}>
                <Text style={styles.sectionTitle}>Recent Transactions</Text>
                <Text style={styles.sectionLink}>See All</Text>
              </View>
              <View style={styles.transactionList}>
                {summary.recent_transactions.map((transaction) => (
                  <RecentTransactionItem
                    key={transaction.id}
                    transaction={transaction}
                  />
                ))}
              </View>
            </View>
          </View>
        </ScrollView>
        <BottomNav navigation={navigation} />
      </View>
    </SafeAreaView>
  );
}

function TopAppBar({
  navigation
}: {
  navigation: DashboardScreenProps["navigation"];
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

function BalanceCard({
  income,
  expense,
  remaining
}: {
  income: number;
  expense: number;
  remaining: number;
}) {
  return (
    <View style={styles.balanceCard}>
      <View style={styles.balanceAccent} />
      <Text style={styles.balanceKicker}>Total Available Balance</Text>
      <Text adjustsFontSizeToFit numberOfLines={1} style={styles.balanceValue}>
        {formatCurrency(remaining)}
      </Text>
      <View style={styles.balanceSplit}>
        <SummaryMetric
          icon="arrow-downward"
          label="Income"
          value={formatCurrency(income)}
        />
        <SummaryMetric
          icon="arrow-upward"
          label="Expenses"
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
  expense,
  remaining,
  resetLabel,
  usagePercent
}: {
  budget: number;
  expense: number;
  remaining: number;
  resetLabel: string;
  usagePercent: number;
}) {
  const progressWidth = `${Math.min(usagePercent, 100)}%` as const;

  // TODO: Replace dashboardMock with getDashboardSummary after backend auth/API are ready.
  return (
    <View style={styles.progressCard}>
      <View style={styles.progressHeader}>
        <View style={styles.progressTitleWrap}>
          <Text style={styles.progressTitle}>Monthly Spend Limit</Text>
          <Text style={styles.progressSubtitle}>
            {usagePercent}% of {formatCurrency(budget)} used
          </Text>
        </View>
        <Text adjustsFontSizeToFit numberOfLines={1} style={styles.progressRemaining}>
          {formatCurrency(remaining)} left
        </Text>
      </View>
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: progressWidth }]} />
      </View>
      <View style={styles.progressFooter}>
        <Text style={styles.progressFootnote}>
          Spent {formatCurrency(expense)}
        </Text>
        <Text style={styles.progressFootnote}>{resetLabel}</Text>
      </View>
    </View>
  );
}

function CategorySpendingCard({
  category
}: {
  category: DashboardCategorySpending;
}) {
  const usage = Math.min(Math.round((category.amount / category.budget) * 100), 100);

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
        <Text style={styles.categoryPercent}>{usage}%</Text>
      </View>
      <Text numberOfLines={1} style={styles.categoryName}>
        {category.name}
      </Text>
      <Text adjustsFontSizeToFit numberOfLines={1} style={styles.categoryAmount}>
        {formatCurrency(category.amount)}
      </Text>
      <View style={styles.categoryTrack}>
        <View
          style={[
            styles.categoryFill,
            { backgroundColor: category.color, width: `${usage}%` }
          ]}
        />
      </View>
    </View>
  );
}

function RecentTransactionItem({
  transaction
}: {
  transaction: DashboardTransaction;
}) {
  const isIncome = transaction.type === "income";

  return (
    <View style={styles.transactionItem}>
      <View
        style={[
          styles.transactionIconWrap,
          isIncome ? styles.transactionIconIncome : styles.transactionIconExpense
        ]}
      >
        <MaterialIcons
          color={isIncome ? colors.surface : colors.primary}
          name={transaction.icon}
          size={21}
        />
      </View>
      <View style={styles.transactionTextWrap}>
        <Text numberOfLines={1} style={styles.transactionTitle}>
          {transaction.title}
        </Text>
        <Text numberOfLines={1} style={styles.transactionMeta}>
          {transaction.category} · {transaction.date}
        </Text>
      </View>
      <Text
        adjustsFontSizeToFit
        numberOfLines={1}
        style={[
          styles.transactionAmount,
          isIncome && styles.transactionAmountIncome
        ]}
      >
        {formatCurrency(transaction.amount)}
      </Text>
    </View>
  );
}

function BottomNav({
  navigation
}: {
  navigation: DashboardScreenProps["navigation"];
}) {
  const items: Array<{
    label: string;
    icon: keyof typeof MaterialIcons.glyphMap;
    route: keyof RootStackParamList;
    active?: boolean;
  }> = [
    { label: "Dashboard", icon: "dashboard", route: routes.dashboard, active: true },
    { label: "Add", icon: "add-circle", route: routes.add },
    { label: "Budget", icon: "account-balance-wallet", route: routes.budget },
    { label: "Insights", icon: "insights", route: routes.insights },
    { label: "Profile", icon: "person", route: routes.profile }
  ];

  return (
    <View style={styles.bottomNav}>
      {items.map((item) => (
        <Pressable
          accessibilityRole="button"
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
  safeArea: {
    backgroundColor: colors.background,
    flex: 1
  },
  screen: {
    flex: 1
  },
  topAppBar: {
    alignItems: "center",
    backgroundColor: colors.background,
    flexDirection: "row",
    justifyContent: "space-between",
    minHeight: 56,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    shadowColor: colors.text,
    shadowOffset: { height: 1, width: 0 },
    shadowOpacity: 0.08,
    shadowRadius: 5,
    elevation: 2,
    zIndex: 2
  },
  topIconButton: {
    alignItems: "center",
    borderRadius: 999,
    height: 40,
    justifyContent: "center",
    width: 40
  },
  topIconPressed: {
    backgroundColor: colors.surfaceLow,
    opacity: 0.78
  },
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
  avatarImage: {
    height: "100%",
    width: "100%"
  },
  scrollContent: {
    alignItems: "center",
    paddingBottom: 116,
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
    textTransform: "uppercase"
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
    maxWidth: 116,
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
    height: 36,
    justifyContent: "center",
    width: 36
  },
  categoryPercent: {
    color: colors.muted,
    fontFamily: fonts.label,
    fontSize: 12,
    fontWeight: "700",
    lineHeight: 16
  },
  categoryName: {
    color: colors.text,
    fontFamily: fonts.label,
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 20
  },
  categoryAmount: {
    color: colors.muted,
    fontFamily: fonts.bodyMedium,
    fontSize: 13,
    lineHeight: 18
  },
  categoryTrack: {
    backgroundColor: colors.surfaceLow,
    borderRadius: 999,
    height: 6,
    overflow: "hidden"
  },
  categoryFill: {
    borderRadius: 999,
    height: "100%"
  },
  transactionList: {
    gap: spacing.sm
  },
  transactionItem: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: "#e2e8f0",
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    gap: 12,
    minHeight: 68,
    padding: 12
  },
  transactionIconWrap: {
    alignItems: "center",
    borderRadius: 999,
    height: 42,
    justifyContent: "center",
    width: 42
  },
  transactionIconIncome: {
    backgroundColor: colors.primary
  },
  transactionIconExpense: {
    backgroundColor: colors.primaryMuted
  },
  transactionTextWrap: {
    flex: 1,
    minWidth: 0
  },
  transactionTitle: {
    color: colors.text,
    fontFamily: fonts.label,
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 20
  },
  transactionMeta: {
    color: colors.muted,
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 16,
    marginTop: 2
  },
  transactionAmount: {
    color: colors.text,
    flexShrink: 1,
    fontFamily: fonts.label,
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 20,
    maxWidth: 92,
    textAlign: "right"
  },
  transactionAmountIncome: {
    color: colors.primary
  },
  bottomNav: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    borderWidth: 1,
    bottom: 0,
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
    shadowRadius: 10,
    elevation: 8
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
  navItemPressed: {
    opacity: 0.72,
    transform: [{ scale: 0.96 }]
  },
  navLabel: {
    color: colors.secondary,
    fontFamily: fonts.label,
    fontSize: 9,
    fontWeight: "500",
    lineHeight: 12
  },
  navLabelActive: {
    color: "#f6fff5",
    fontWeight: "700"
  }
});
