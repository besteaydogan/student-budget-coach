import { MaterialIcons } from "@expo/vector-icons";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CategorySpendingGrid } from "../components/CategorySpendingGrid";
import { EmptyState, ErrorState, LoadingState } from "../components/StateViews";
import { TopAppBar } from "../components/TopAppBar";
import { strings } from "../constants/strings";
import { colors, fonts, spacing } from "../constants/theme";
import { useBudget, useSpendingByCategory } from "../hooks/useMonthlyData";
import { usePullToRefresh } from "../hooks/usePullToRefresh";
import { upsertBudget } from "../services/budgetApi";
import { queryKeys, refreshAfterSave } from "../services/queryClient";
import type { Budget, UpsertBudgetInput } from "../types/api";
import { formatMonth, getLocalMonth } from "../utils/date";
import {
  formatCurrency,
  formatPercent,
  getAmountError,
  parseAmount,
  toAmountInput
} from "../utils/money";

export function BudgetScreen() {
  const { width } = useWindowDimensions();
  const isCompact = width < 360;
  const inputRef = useRef<TextInput>(null);
  const month = getLocalMonth();
  const client = useQueryClient();
  const budgetQuery = useBudget(month);
  const categoriesQuery = useSpendingByCategory(month);
  const refresh = () =>
    Promise.all([budgetQuery.refetch(), categoriesQuery.refetch()]);
  const pull = usePullToRefresh(refresh);
  // Null until the user types, so the field follows the saved target.
  const [draft, setDraft] = useState<string | null>(null);
  const [amountError, setAmountError] = useState("");
  const saveBudget = useMutation({
    mutationFn: (input: UpsertBudgetInput) => upsertBudget(input),
    onSuccess: (saved) => {
      client.setQueryData(queryKeys.budget(saved.month), saved);
      setDraft(null);
      void refreshAfterSave(client, "budget");
    }
  });

  const budget = budgetQuery.data;
  const hasTarget = budget !== undefined && budget.target_amount > 0;
  const amount =
    draft ?? (hasTarget ? toAmountInput(budget.target_amount) : "");

  function handleAmountChange(value: string) {
    setDraft(value);
    setAmountError("");
    saveBudget.reset();
  }

  function handleSubmit() {
    const error = getAmountError(amount, strings.budget.amountLabel);
    const targetAmount = parseAmount(amount);

    if (error || targetAmount === null) {
      setAmountError(error ?? "");
      saveBudget.reset();
      return;
    }

    saveBudget.mutate({ month, target_amount: targetAmount });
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
              <Text style={styles.pageTitle}>{strings.budget.title}</Text>
              <Text style={styles.pageSubtitle}>
                {strings.budget.subtitle}
              </Text>
            </View>

            {budget ? (
              <>
                {hasTarget ? (
                  <BudgetSummaryCard
                    budget={budget}
                    isCompact={isCompact}
                    onEdit={() => inputRef.current?.focus()}
                  />
                ) : (
                  <EmptyState
                    action={{
                      label: strings.budget.set,
                      onPress: () => inputRef.current?.focus()
                    }}
                    icon="account-balance-wallet"
                    message={
                      budget.spent_amount > 0
                        ? strings.budget.emptySpentMessage(
                            formatCurrency(budget.spent_amount)
                          )
                        : strings.budget.emptyMessage
                    }
                    title={strings.budget.emptyTitle(formatMonth(month))}
                  />
                )}

                <BudgetFormCard
                  amount={amount}
                  errorMessage={amountError || (saveBudget.error?.message ?? "")}
                  inputRef={inputRef}
                  isSubmitting={saveBudget.isPending}
                  onAmountChange={handleAmountChange}
                  onSubmit={handleSubmit}
                  successMessage={
                    saveBudget.isSuccess ? strings.budget.saved : ""
                  }
                />

                <View style={styles.section}>
                  <View>
                    <Text style={styles.sectionTitle}>{strings.budget.breakdownTitle}</Text>
                    <Text style={styles.sectionSubtitle}>
                      {strings.budget.breakdownSubtitle}
                    </Text>
                  </View>
                  {categoriesQuery.data ? (
                    categoriesQuery.data.categories.length > 0 ? (
                      <CategorySpendingGrid
                        categories={categoriesQuery.data.categories}
                      />
                    ) : (
                      <Text style={styles.sectionSubtitle}>
                        {strings.budget.noExpenses}
                      </Text>
                    )
                  ) : categoriesQuery.error ? (
                    <ErrorState
                      message={categoriesQuery.error.message}
                      onRetry={() => void categoriesQuery.refetch()}
                    />
                  ) : (
                    <LoadingState />
                  )}
                </View>
              </>
            ) : budgetQuery.error ? (
              <ErrorState
                message={budgetQuery.error.message}
                onRetry={() => void refresh()}
              />
            ) : (
              <LoadingState />
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function BudgetSummaryCard({
  budget,
  isCompact,
  onEdit
}: {
  budget: Budget;
  isCompact: boolean;
  onEdit: () => void;
}) {
  const usagePercent = Math.round(budget.usage_percent);
  const progressWidth = `${Math.min(usagePercent, 100)}%` as const;
  const isOverBudget = budget.remaining_amount < 0;

  return (
    <View style={styles.summaryCard}>
      <View style={styles.summaryAccent} />
      <View style={styles.summaryHeader}>
        <View style={styles.summaryTitleWrap}>
          <Text style={styles.summaryKicker}>{strings.budget.monthly}</Text>
          <View style={styles.summaryAmountRow}>
            <Text adjustsFontSizeToFit numberOfLines={1} style={styles.summaryAmount}>
              {formatCurrency(budget.target_amount)}
            </Text>
            <Text style={styles.perMonth}>{strings.budget.perMonth}</Text>
          </View>
          <Text style={styles.monthLabel}>{formatMonth(budget.month)}</Text>
        </View>
        <Pressable
          accessibilityLabel={strings.budget.edit}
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
          label={strings.budget.spentLabel}
          value={formatCurrency(budget.spent_amount)}
        />
        <SummaryMetric
          label={isOverBudget ? strings.budget.overLabel : strings.budget.remainingLabel}
          tone={isOverBudget ? "danger" : "primary"}
          value={formatCurrency(Math.abs(budget.remaining_amount))}
        />
      </View>

      <View style={styles.progressBlock}>
        <View style={styles.progressMeta}>
          <Text style={styles.progressLabel}>{strings.budget.used}</Text>
          <Text style={[styles.progressPercent, isOverBudget && styles.dangerText]}>
            {formatPercent(usagePercent)}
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
            ? strings.budget.overHint(formatCurrency(-budget.remaining_amount))
            : strings.budget.leftHint(
                formatPercent(Math.max(100 - usagePercent, 0))
              )}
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
        <Text style={styles.formTitle}>{strings.budget.formTitle}</Text>
        <Text style={styles.formSubtitle}>
          {strings.budget.formSubtitle}
        </Text>
      </View>
      <View style={styles.fieldGroup}>
        <Text style={styles.fieldLabel}>{strings.budget.amountLabel}</Text>
        <View style={[styles.inputShell, Boolean(errorMessage) && styles.inputError]}>
          <Text style={styles.inputPrefix}>₺</Text>
          <TextInput
            accessibilityLabel={strings.budget.amountLabel}
            editable={!isSubmitting}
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
          {isSubmitting ? strings.budget.updating : strings.budget.update}
        </Text>
      </Pressable>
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
  }
});
