import { MaterialIcons } from "@expo/vector-icons";
import { useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { TopAppBar } from "../components/TopAppBar";
import { colors, fonts, spacing } from "../constants/theme";
import { routes } from "../navigation/routes";
import {
  budgetMock,
  formatBudgetCurrency,
  type CategoryBudgetMock
} from "../services/budgetMock";
import type { MainTabScreenProps } from "../types/navigation";

type BudgetScreenProps = MainTabScreenProps<"Budget">;

function parseBudgetAmount(value: string) {
  return Number(value.trim().replace(/\s/g, "").replace(",", "."));
}

export function BudgetScreen({ navigation }: BudgetScreenProps) {
  const { width } = useWindowDimensions();
  const isCompact = width < 360;
  const inputRef = useRef<TextInput>(null);
  const [monthlyBudget, setMonthlyBudget] = useState(budgetMock.monthly_budget);
  const [budgetAmount, setBudgetAmount] = useState(
    String(budgetMock.monthly_budget)
  );
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const remainingBudget = Math.max(monthlyBudget - budgetMock.total_spent, 0);
  const usagePercent = Math.round(
    (budgetMock.total_spent / monthlyBudget) * 100
  );

  function handleAmountChange(value: string) {
    setBudgetAmount(value);
    setErrorMessage("");
    setSuccessMessage("");
  }

  async function handleSubmit() {
    const normalizedAmount = budgetAmount.trim();
    const numericAmount = parseBudgetAmount(normalizedAmount);

    setSuccessMessage("");

    if (!normalizedAmount) {
      setErrorMessage("Budget amount is required.");
      return;
    }

    if (!Number.isFinite(numericAmount)) {
      setErrorMessage("Budget amount must be numeric.");
      return;
    }

    if (numericAmount <= 0) {
      setErrorMessage("Budget amount must be greater than 0.");
      return;
    }

    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 400));

    // TODO: Call budgetApi.upsertBudget when real API integration is in scope.
    setMonthlyBudget(numericAmount);
    setBudgetAmount(String(numericAmount));
    setIsSubmitting(false);
    setSuccessMessage("Your monthly budget was updated.");
  }

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.screen}
      >
        <TopAppBar />
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            isCompact && styles.scrollContentCompact
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.content}>
            <View style={styles.pageHeader}>
              <Text style={styles.pageTitle}>Budget</Text>
              <Text style={styles.pageSubtitle}>
                Plan your month and keep spending on track.
              </Text>
            </View>

            <BudgetSummaryCard
              isCompact={isCompact}
              monthlyBudget={monthlyBudget}
              onEdit={() => inputRef.current?.focus()}
              remainingBudget={remainingBudget}
              usagePercent={usagePercent}
            />

            <BudgetFormCard
              amount={budgetAmount}
              errorMessage={errorMessage}
              inputRef={inputRef}
              isSubmitting={isSubmitting}
              onAmountChange={handleAmountChange}
              onSubmit={handleSubmit}
              successMessage={successMessage}
            />

            <View style={styles.section}>
              <View>
                <Text style={styles.sectionTitle}>Category budgets</Text>
                <Text style={styles.sectionSubtitle}>
                  See how each spending area is tracking.
                </Text>
              </View>
              <View style={styles.categoryList}>
                {budgetMock.category_budgets.map((category) => (
                  <CategoryBudgetCard category={category} key={category.name} />
                ))}
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function BudgetSummaryCard({
  isCompact,
  monthlyBudget,
  onEdit,
  remainingBudget,
  usagePercent
}: {
  isCompact: boolean;
  monthlyBudget: number;
  onEdit: () => void;
  remainingBudget: number;
  usagePercent: number;
}) {
  const progressWidth = `${Math.min(usagePercent, 100)}%` as const;
  const isOverBudget = usagePercent > 100;

  return (
    <View style={styles.summaryCard}>
      <View style={styles.summaryAccent} />
      <View style={styles.summaryHeader}>
        <View style={styles.summaryTitleWrap}>
          <Text style={styles.summaryKicker}>Monthly budget</Text>
          <View style={styles.summaryAmountRow}>
            <Text adjustsFontSizeToFit numberOfLines={1} style={styles.summaryAmount}>
              {formatBudgetCurrency(monthlyBudget)}
            </Text>
            <Text style={styles.perMonth}>/ month</Text>
          </View>
          <Text style={styles.monthLabel}>{budgetMock.monthLabel}</Text>
        </View>
        <Pressable
          accessibilityLabel="Edit monthly budget"
          accessibilityRole="button"
          onPress={onEdit}
          style={({ pressed }) => [
            styles.editButton,
            pressed && styles.editButtonPressed
          ]}
        >
          <MaterialIcons color={colors.primary} name="edit" size={20} />
        </Pressable>
      </View>

      <View style={[styles.metricRow, isCompact && styles.metricRowCompact]}>
        <SummaryMetric
          label="Spent"
          value={formatBudgetCurrency(budgetMock.total_spent)}
        />
        <SummaryMetric
          label="Remaining"
          tone={isOverBudget ? "danger" : "primary"}
          value={formatBudgetCurrency(remainingBudget)}
        />
      </View>

      <View style={styles.progressBlock}>
        <View style={styles.progressMeta}>
          <Text style={styles.progressLabel}>Budget used</Text>
          <Text style={[styles.progressPercent, isOverBudget && styles.dangerText]}>
            {usagePercent}%
          </Text>
        </View>
        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              isOverBudget && styles.progressFillDanger,
              { width: progressWidth }
            ]}
          />
        </View>
        <Text style={styles.progressHint}>
          {isOverBudget
            ? "Your spending is above the current monthly limit."
            : `${100 - usagePercent}% of your budget is still available.`}
        </Text>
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
  tone?: "default" | "primary" | "danger";
  value: string;
}) {
  return (
    <View style={styles.metricItem}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text
        adjustsFontSizeToFit
        numberOfLines={1}
        style={[
          styles.metricValue,
          tone === "primary" && styles.primaryText,
          tone === "danger" && styles.dangerText
        ]}
      >
        {value}
      </Text>
    </View>
  );
}

function BudgetFormCard({
  amount,
  errorMessage,
  inputRef,
  isSubmitting,
  onAmountChange,
  onSubmit,
  successMessage
}: {
  amount: string;
  errorMessage: string;
  inputRef: React.RefObject<TextInput | null>;
  isSubmitting: boolean;
  onAmountChange: (value: string) => void;
  onSubmit: () => void;
  successMessage: string;
}) {
  return (
    <View style={styles.formCard}>
      <View>
        <Text style={styles.formTitle}>Set monthly limit</Text>
        <Text style={styles.formSubtitle}>
          Update the amount you want to spend this month.
        </Text>
      </View>
      <View style={styles.fieldGroup}>
        <Text style={styles.fieldLabel}>Budget amount</Text>
        <View style={[styles.inputShell, Boolean(errorMessage) && styles.inputError]}>
          <Text style={styles.inputPrefix}>₺</Text>
          <TextInput
            accessibilityLabel="Monthly budget amount"
            keyboardType="decimal-pad"
            onChangeText={onAmountChange}
            placeholder="0"
            placeholderTextColor="#87948d"
            ref={inputRef}
            returnKeyType="done"
            style={styles.input}
            value={amount}
          />
        </View>
        {errorMessage ? (
          <View accessibilityLiveRegion="polite" style={styles.feedbackRow}>
            <MaterialIcons color={colors.danger} name="error-outline" size={16} />
            <Text style={styles.errorText}>{errorMessage}</Text>
          </View>
        ) : null}
        {successMessage ? (
          <View accessibilityLiveRegion="polite" style={styles.successBanner}>
            <MaterialIcons color={colors.primary} name="check-circle" size={18} />
            <Text style={styles.successText}>{successMessage}</Text>
          </View>
        ) : null}
      </View>
      <Pressable
        accessibilityRole="button"
        disabled={isSubmitting}
        onPress={onSubmit}
        style={({ pressed }) => [
          styles.submitButton,
          pressed && !isSubmitting && styles.submitButtonPressed,
          isSubmitting && styles.submitButtonDisabled
        ]}
      >
        <MaterialIcons color={colors.surface} name="save" size={20} />
        <Text style={styles.submitButtonText}>
          {isSubmitting ? "Updating..." : "Update Budget"}
        </Text>
      </Pressable>
    </View>
  );
}

function CategoryBudgetCard({ category }: { category: CategoryBudgetMock }) {
  const usagePercent = Math.round((category.spent / category.budget) * 100);
  const progressWidth = `${Math.min(usagePercent, 100)}%` as const;
  const isOverBudget = usagePercent > 100;

  return (
    <View style={[styles.categoryCard, isOverBudget && styles.categoryCardDanger]}>
      <View
        style={[
          styles.categoryIcon,
          { backgroundColor: category.surfaceColor }
        ]}
      >
        <MaterialIcons color={category.color} name={category.icon} size={21} />
      </View>
      <View style={styles.categoryContent}>
        <View style={styles.categoryHeadingRow}>
          <Text numberOfLines={1} style={styles.categoryName}>
            {category.name}
          </Text>
          <Text style={[styles.categoryPercent, isOverBudget && styles.dangerText]}>
            {usagePercent}%
          </Text>
        </View>
        <Text adjustsFontSizeToFit numberOfLines={1} style={styles.categoryAmount}>
          {formatBudgetCurrency(category.spent)} of{" "}
          {formatBudgetCurrency(category.budget)}
        </Text>
        <View style={styles.categoryTrack}>
          <View
            style={[
              styles.categoryFill,
              { backgroundColor: isOverBudget ? colors.danger : category.color },
              { width: progressWidth }
            ]}
          />
        </View>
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
  content: { gap: spacing.lg, maxWidth: 448, width: "100%" },
  pageHeader: { gap: 2 },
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
    gap: 20,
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
    height: 118,
    opacity: 0.1,
    position: "absolute",
    right: -38,
    top: -40,
    width: 118
  },
  summaryHeader: {
    alignItems: "flex-start",
    flexDirection: "row",
    gap: spacing.md,
    justifyContent: "space-between"
  },
  summaryTitleWrap: { flex: 1, minWidth: 0 },
  summaryKicker: {
    color: colors.muted,
    fontFamily: fonts.label,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.8,
    lineHeight: 16,
    textTransform: "uppercase"
  },
  summaryAmountRow: {
    alignItems: "flex-end",
    flexDirection: "row",
    gap: spacing.sm,
    marginTop: 2
  },
  summaryAmount: {
    color: colors.primary,
    flexShrink: 1,
    fontFamily: fonts.headlineStrong,
    fontSize: 32,
    fontWeight: "800",
    lineHeight: 40
  },
  perMonth: {
    color: colors.muted,
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 20,
    marginBottom: 3
  },
  monthLabel: {
    color: colors.muted,
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 16,
    marginTop: 2
  },
  editButton: {
    alignItems: "center",
    backgroundColor: colors.surfaceLow,
    borderRadius: 999,
    height: 44,
    justifyContent: "center",
    width: 44
  },
  editButtonPressed: { opacity: 0.72, transform: [{ scale: 0.96 }] },
  metricRow: {
    borderBottomColor: colors.surfaceLow,
    borderBottomWidth: 1,
    borderTopColor: colors.surfaceLow,
    borderTopWidth: 1,
    flexDirection: "row",
    gap: spacing.md,
    paddingVertical: spacing.md
  },
  metricRowCompact: { gap: spacing.sm },
  metricItem: { flex: 1, minWidth: 0 },
  metricLabel: {
    color: colors.muted,
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 16
  },
  metricValue: {
    color: colors.text,
    fontFamily: fonts.label,
    fontSize: 16,
    fontWeight: "700",
    lineHeight: 24,
    marginTop: 2
  },
  primaryText: { color: colors.primary },
  dangerText: { color: colors.danger },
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
  progressFillDanger: { backgroundColor: colors.danger },
  progressHint: {
    color: colors.muted,
    fontFamily: fonts.body,
    fontSize: 11,
    lineHeight: 16
  },
  formCard: {
    backgroundColor: colors.surface,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    borderWidth: 1,
    elevation: 2,
    gap: spacing.md,
    padding: 20,
    shadowColor: colors.text,
    shadowOffset: { height: 2, width: 0 },
    shadowOpacity: 0.06,
    shadowRadius: 8
  },
  formTitle: {
    color: colors.text,
    fontFamily: fonts.headline,
    fontSize: 18,
    fontWeight: "700",
    lineHeight: 24
  },
  formSubtitle: {
    color: colors.muted,
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 2
  },
  fieldGroup: { gap: spacing.sm },
  fieldLabel: {
    color: colors.text,
    fontFamily: fonts.label,
    fontSize: 13,
    fontWeight: "700",
    lineHeight: 18
  },
  inputShell: {
    alignItems: "center",
    backgroundColor: colors.inputSurface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    minHeight: 52,
    paddingHorizontal: spacing.md
  },
  inputError: { borderColor: colors.danger, borderWidth: 2 },
  inputPrefix: {
    color: colors.primary,
    fontFamily: fonts.headline,
    fontSize: 20,
    fontWeight: "700",
    lineHeight: 28,
    marginRight: spacing.sm
  },
  input: {
    color: colors.text,
    flex: 1,
    fontFamily: fonts.bodyMedium,
    fontSize: 18,
    minWidth: 0,
    paddingVertical: 12
  },
  feedbackRow: { alignItems: "center", flexDirection: "row", gap: 6 },
  errorText: {
    color: colors.danger,
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 16
  },
  successBanner: {
    alignItems: "center",
    backgroundColor: colors.primaryMuted,
    borderRadius: 8,
    flexDirection: "row",
    gap: spacing.sm,
    padding: 12
  },
  successText: {
    color: colors.primary,
    flex: 1,
    fontFamily: fonts.bodyMedium,
    fontSize: 12,
    lineHeight: 18
  },
  submitButton: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: 8,
    flexDirection: "row",
    gap: spacing.sm,
    justifyContent: "center",
    minHeight: 50,
    paddingHorizontal: spacing.md,
    paddingVertical: 12
  },
  submitButtonPressed: { opacity: 0.78, transform: [{ scale: 0.98 }] },
  submitButtonDisabled: { opacity: 0.58 },
  submitButtonText: {
    color: colors.surface,
    fontFamily: fonts.label,
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 20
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
  categoryList: { gap: spacing.sm },
  categoryCard: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: "#e2e8f0",
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    gap: 12,
    minHeight: 82,
    padding: 14
  },
  categoryCardDanger: { borderColor: colors.dangerSurface },
  categoryIcon: {
    alignItems: "center",
    borderRadius: 999,
    height: 42,
    justifyContent: "center",
    width: 42
  },
  categoryContent: { flex: 1, gap: 4, minWidth: 0 },
  categoryHeadingRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.sm,
    justifyContent: "space-between"
  },
  categoryName: {
    color: colors.text,
    flex: 1,
    fontFamily: fonts.label,
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 20
  },
  categoryPercent: {
    color: colors.muted,
    fontFamily: fonts.label,
    fontSize: 12,
    fontWeight: "700",
    lineHeight: 16
  },
  categoryAmount: {
    color: colors.muted,
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 16
  },
  categoryTrack: {
    backgroundColor: colors.surfaceLow,
    borderRadius: 999,
    height: 6,
    overflow: "hidden"
  },
  categoryFill: { borderRadius: 999, height: "100%" }
});
