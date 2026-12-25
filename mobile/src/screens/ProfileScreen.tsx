import { MaterialIcons } from "@expo/vector-icons";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions
} from "react-native";
import { AuthTextInput } from "../components/AuthTextInput";
import { FormMessage } from "../components/FormMessage";
import { PrimaryButton } from "../components/PrimaryButton";
import { ScreenContainer } from "../components/ScreenContainer";
import { ErrorState, LoadingState } from "../components/StateViews";
import { strings } from "../constants/strings";
import { colors, fonts, spacing } from "../constants/theme";
import { useAuthSession } from "../hooks/useAuthSession";
import { useDashboardSummary, useProfile } from "../hooks/useMonthlyData";
import { usePullToRefresh } from "../hooks/usePullToRefresh";
import { routes } from "../navigation/routes";
import { getAuthErrorMessage, logout } from "../services/authService";
import { updateProfile } from "../services/profileApi";
import { queryKeys } from "../services/queryClient";
import type { DashboardSummary, Profile, UpdateProfileInput } from "../types/api";
import type { MainTabScreenProps } from "../types/navigation";
import { formatMonth, getLocalMonth } from "../utils/date";
import { formatCurrency, formatPercent } from "../utils/money";

/** The API refuses longer names. */
const NAME_MAX_LENGTH = 120;

type ProfileScreenProps = MainTabScreenProps<"Profile">;

type LinkItem = {
  icon: keyof typeof MaterialIcons.glyphMap;
  label: string;
  onPress: () => void;
};

export function ProfileScreen({ navigation }: ProfileScreenProps) {
  const { width } = useWindowDimensions();
  const isCompact = width < 360;
  const { session } = useAuthSession();
  const profileQuery = useProfile();
  const summaryQuery = useDashboardSummary(getLocalMonth());
  const refresh = () =>
    Promise.all([profileQuery.refetch(), summaryQuery.refetch()]);
  const pull = usePullToRefresh(refresh);
  const [isEditing, setIsEditing] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState("");
  const profile = profileQuery.data;
  const summary = summaryQuery.data;
  const error = profileQuery.error ?? summaryQuery.error;

  async function handleSignOut() {
    setSignOutError("");
    setIsSigningOut(true);

    try {
      // The navigator returns to login once the session is gone, and
      // AuthSessionProvider clears the data cached for this account.
      await logout();
    } catch (reason) {
      setSignOutError(getAuthErrorMessage(reason));
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <ScreenContainer edges={["left", "right"]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.screen}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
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
            {profile && summary ? (
              <>
                {isEditing ? (
                  <ProfileForm
                    onClose={() => setIsEditing(false)}
                    profile={profile}
                  />
                ) : (
                  <UserSummaryCard
                    email={session?.user.email ?? ""}
                    onEdit={() => setIsEditing(true)}
                    profile={profile}
                  />
                )}
                <BudgetSummaryCard summary={summary} />
                <FinancialSummary isCompact={isCompact} summary={summary} />
              </>
            ) : error ? (
              <ErrorState
                message={error.message}
                onRetry={() => void refresh()}
              />
            ) : (
              <LoadingState />
            )}

            <LinkList
              items={[
                {
                  icon: "receipt-long",
                  label: strings.transactions.title,
                  onPress: () => navigation.navigate(routes.transactions)
                },
                {
                  icon: "tune",
                  label: strings.profile.budgetSettings,
                  onPress: () => navigation.navigate(routes.budget)
                }
              ]}
            />

            {signOutError ? (
              <Text accessibilityRole="alert" style={styles.signOutError}>
                {signOutError}
              </Text>
            ) : null}
            <Pressable
              accessibilityLabel={strings.profile.signOut}
              accessibilityRole="button"
              disabled={isSigningOut}
              onPress={handleSignOut}
              style={({ pressed }) => [
                styles.signOutButton,
                pressed && styles.signOutPressed
              ]}
            >
              <MaterialIcons color={colors.danger} name="logout" size={20} />
              <Text style={styles.signOutText}>
                {isSigningOut ? strings.profile.signingOut : strings.profile.signOut}
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

function UserSummaryCard({
  email,
  onEdit,
  profile
}: {
  email: string;
  onEdit: () => void;
  profile: Profile;
}) {
  return (
    <View style={[styles.card, styles.userCard]}>
      <View style={styles.avatar}>
        <MaterialIcons color={colors.muted} name="person" size={34} />
      </View>
      <View style={styles.userTextWrap}>
        <Text numberOfLines={1} style={styles.userName}>
          {profile.full_name}
        </Text>
        <Text numberOfLines={1} style={styles.userEmail}>
          {email}
        </Text>
        <Text numberOfLines={1} style={styles.userEmail}>
          {profile.school_name ?? strings.profile.noSchool}
        </Text>
      </View>
      <Pressable
        accessibilityLabel={strings.profile.edit}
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
  );
}

function ProfileForm({
  onClose,
  profile
}: {
  onClose: () => void;
  profile: Profile;
}) {
  const client = useQueryClient();
  const [fullName, setFullName] = useState(profile.full_name);
  const [schoolName, setSchoolName] = useState(profile.school_name ?? "");
  const [nameError, setNameError] = useState("");
  const save = useMutation({
    mutationFn: (input: UpdateProfileInput) => updateProfile(input),
    onSuccess: (saved) => {
      client.setQueryData(queryKeys.profile(), saved);
      onClose();
    }
  });

  function handleSave() {
    if (!fullName.trim()) {
      save.reset();
      setNameError(strings.profile.fullNameRequired);
      return;
    }

    setNameError("");
    save.mutate({
      full_name: fullName.trim(),
      school_name: schoolName.trim() || null
    });
  }

  return (
    <View style={styles.card}>
      <AuthTextInput
        autoCapitalize="words"
        autoComplete="name"
        editable={!save.isPending}
        label={strings.profile.fullName}
        maxLength={NAME_MAX_LENGTH}
        onChangeText={setFullName}
        value={fullName}
      />
      <AuthTextInput
        autoCapitalize="words"
        editable={!save.isPending}
        label={strings.profile.school}
        maxLength={NAME_MAX_LENGTH}
        onChangeText={setSchoolName}
        placeholder={strings.profile.schoolPlaceholder}
        value={schoolName}
      />
      <FormMessage
        message={nameError || (save.error?.message ?? "")}
        tone="error"
      />
      <PrimaryButton
        label={strings.common.save}
        loading={save.isPending}
        loadingLabel={strings.common.saving}
        onPress={handleSave}
      />
      <Pressable
        accessibilityRole="button"
        disabled={save.isPending}
        onPress={onClose}
        style={({ pressed }) => [
          styles.cancelButton,
          pressed && styles.editButtonPressed
        ]}
      >
        <Text style={styles.cancelText}>{strings.common.cancel}</Text>
      </Pressable>
    </View>
  );
}

function BudgetSummaryCard({ summary }: { summary: DashboardSummary }) {
  const { budget } = summary;
  const hasTarget = budget.target_amount > 0;
  const isOver = hasTarget && budget.remaining_amount < 0;
  const usagePercent = Math.round(budget.usage_percent);

  return (
    <View style={styles.card}>
      <View style={styles.budgetHeader}>
        <View style={styles.budgetTitleWrap}>
          <Text style={styles.cardKicker}>{strings.profile.monthlyBudget}</Text>
          <Text adjustsFontSizeToFit numberOfLines={1} style={styles.budgetValue}>
            {hasTarget ? formatCurrency(budget.target_amount) : strings.profile.budgetNotSet}
          </Text>
        </View>
        <View style={styles.monthBadge}>
          <Text style={styles.monthBadgeText}>{formatMonth(summary.month)}</Text>
        </View>
      </View>
      {hasTarget ? (
        <View style={styles.progressBlock}>
          <View style={styles.progressMeta}>
            <Text style={styles.progressLabel}>
              {strings.profile.spent(formatCurrency(budget.spent_amount))}
            </Text>
            <Text style={[styles.progressLabel, isOver && styles.dangerText]}>
              {formatPercent(usagePercent)}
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
        </View>
      ) : null}
    </View>
  );
}

function FinancialSummary({
  isCompact,
  summary
}: {
  isCompact: boolean;
  summary: DashboardSummary;
}) {
  const items = [
    { label: strings.common.income, value: summary.total_income },
    { label: strings.common.expenses, value: summary.total_expense },
    { label: strings.common.balance, value: summary.net_balance }
  ];

  return (
    <View style={[styles.summaryGrid, isCompact && styles.summaryGridCompact]}>
      {items.map((item) => (
        <View key={item.label} style={styles.summaryTile}>
          <Text style={styles.summaryLabel}>{item.label}</Text>
          <Text adjustsFontSizeToFit numberOfLines={1} style={styles.summaryValue}>
            {formatCurrency(item.value)}
          </Text>
        </View>
      ))}
    </View>
  );
}

function LinkList({ items }: { items: LinkItem[] }) {
  return (
    <View style={styles.settingsCard}>
      {items.map((item, index) => (
        <Pressable
          accessibilityRole="button"
          key={item.label}
          onPress={item.onPress}
          style={({ pressed }) => [
            styles.settingRow,
            index < items.length - 1 && styles.settingDivider,
            pressed && styles.settingPressed
          ]}
        >
          <MaterialIcons color={colors.primary} name={item.icon} size={22} />
          <Text numberOfLines={1} style={styles.settingLabel}>
            {item.label}
          </Text>
          <MaterialIcons color={colors.muted} name="chevron-right" size={20} />
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1
  },
  scrollContent: {
    alignItems: "center",
    paddingBottom: spacing.md
  },
  content: {
    gap: spacing.md,
    maxWidth: 448,
    width: "100%"
  },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    elevation: 2,
    gap: spacing.md,
    padding: 20,
    shadowColor: colors.text,
    shadowOffset: { height: 2, width: 0 },
    shadowOpacity: 0.06,
    shadowRadius: 8
  },
  userCard: {
    alignItems: "center",
    flexDirection: "row"
  },
  editButton: {
    alignItems: "center",
    borderRadius: 999,
    height: 44,
    justifyContent: "center",
    width: 44
  },
  editButtonPressed: {
    backgroundColor: colors.surfaceLow
  },
  cancelButton: {
    alignItems: "center",
    borderRadius: 8,
    justifyContent: "center",
    minHeight: 44
  },
  cancelText: {
    color: colors.muted,
    fontFamily: fonts.label,
    fontSize: 14,
    lineHeight: 20
  },
  budgetTitleWrap: {
    flex: 1,
    minWidth: 0
  },
  progressFillDanger: {
    backgroundColor: colors.danger
  },
  dangerText: {
    color: colors.danger
  },
  avatar: {
    alignItems: "center",
    backgroundColor: colors.surfaceLow,
    borderRadius: 32,
    height: 64,
    justifyContent: "center",
    width: 64
  },
  userTextWrap: {
    flex: 1,
    minWidth: 0
  },
  userName: {
    color: colors.text,
    fontFamily: fonts.headline,
    fontSize: 18,
    fontWeight: "600",
    lineHeight: 24
  },
  userEmail: {
    color: colors.muted,
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 16,
    marginTop: 2
  },
  budgetHeader: {
    alignItems: "flex-start",
    flexDirection: "row",
    gap: spacing.md,
    justifyContent: "space-between"
  },
  cardKicker: {
    color: colors.muted,
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 16
  },
  budgetValue: {
    color: colors.primary,
    fontFamily: fonts.headline,
    fontSize: 24,
    fontWeight: "700",
    lineHeight: 32,
    marginTop: 2
  },
  monthBadge: {
    backgroundColor: colors.surfaceLow,
    borderRadius: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4
  },
  monthBadgeText: {
    color: colors.muted,
    fontFamily: fonts.bodyMedium,
    fontSize: 12,
    lineHeight: 16
  },
  progressBlock: {
    gap: spacing.sm
  },
  progressMeta: {
    flexDirection: "row",
    justifyContent: "space-between"
  },
  progressLabel: {
    color: colors.muted,
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 16
  },
  progressTrack: {
    backgroundColor: colors.primaryMuted,
    borderRadius: 999,
    height: 8,
    overflow: "hidden"
  },
  progressFill: {
    backgroundColor: colors.primary,
    borderRadius: 999,
    height: "100%"
  },
  summaryGrid: {
    flexDirection: "row",
    gap: spacing.sm
  },
  summaryGridCompact: {
    flexDirection: "column"
  },
  summaryTile: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    flex: 1,
    padding: 12
  },
  summaryLabel: {
    color: colors.muted,
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 16
  },
  summaryValue: {
    color: colors.text,
    fontFamily: fonts.label,
    fontSize: 14,
    fontWeight: "600",
    lineHeight: 22,
    marginTop: 4
  },
  settingsCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    overflow: "hidden",
    shadowColor: colors.text,
    shadowOffset: { height: 2, width: 0 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 1
  },
  settingRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    minHeight: 56,
    paddingHorizontal: spacing.md,
    paddingVertical: 14
  },
  settingDivider: {
    borderBottomColor: colors.border,
    borderBottomWidth: StyleSheet.hairlineWidth
  },
  settingPressed: {
    backgroundColor: colors.surfaceLow,
    transform: [{ scale: 0.99 }]
  },
  settingLabel: {
    color: colors.text,
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 19
  },
  signOutError: {
    color: colors.danger,
    fontFamily: fonts.bodyMedium,
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center"
  },
  signOutButton: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    gap: spacing.sm,
    justifyContent: "center",
    marginBottom: spacing.lg,
    marginTop: spacing.md,
    minHeight: 48,
    paddingHorizontal: spacing.md,
    paddingVertical: 12
  },
  signOutPressed: {
    backgroundColor: colors.dangerSurface,
    borderColor: colors.danger,
    transform: [{ scale: 0.98 }]
  },
  signOutText: {
    color: colors.danger,
    fontFamily: fonts.label,
    fontSize: 14,
    fontWeight: "600",
    lineHeight: 20
  }
});
