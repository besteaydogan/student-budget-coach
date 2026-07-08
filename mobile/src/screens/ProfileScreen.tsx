import { MaterialIcons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useLayoutEffect } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions
} from "react-native";
import { ScreenContainer } from "../components/ScreenContainer";
import { colors, fonts, spacing } from "../constants/theme";
import { routes } from "../navigation/routes";
import { getMockProfileOverview } from "../services/profileMock";
import type { RootStackParamList } from "../types/navigation";

type ProfileScreenProps = NativeStackScreenProps<RootStackParamList, "Profile">;

type SettingItem = {
  label: string;
  icon: keyof typeof MaterialIcons.glyphMap;
  disabled?: boolean;
  badge?: string;
  onPress?: () => void;
};

const profileOverview = getMockProfileOverview();

const accountSettings: SettingItem[] = [
  { label: "Personal Information", icon: "person-outline" },
  { label: "Categories", icon: "category" },
  { label: "Budget Settings", icon: "tune" },
  { label: "Notification Preferences", icon: "notifications-none" }
];

const appSettings: SettingItem[] = [
  { label: "Data & Privacy", icon: "lock-outline" },
  { label: "Export Summary", icon: "file-download", disabled: true, badge: "Coming Soon" },
  { label: "Help Center", icon: "help-outline" }
];

export function ProfileScreen({ navigation }: ProfileScreenProps) {
  const { width } = useWindowDimensions();
  const isCompact = width < 360;

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Pressable
          accessibilityLabel="Settings"
          accessibilityRole="button"
          hitSlop={10}
          style={({ pressed }) => pressed && styles.headerIconPressed}
        >
          <MaterialIcons
            color={colors.muted}
            name="settings"
            size={24}
          />
        </Pressable>
      )
    });
  }, [navigation]);

  function handleSignOut() {
    navigation.reset({
      index: 0,
      routes: [{ name: routes.login }]
    });
  }

  function navigateTo(routeName: keyof RootStackParamList) {
    navigation.navigate(routeName);
  }

  return (
    <ScreenContainer>
      <View style={styles.screen}>
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            isCompact && styles.compactScrollContent
          ]}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.content}>
            <UserSummaryCard />
            <BudgetSummaryCard />
            <FinancialSummary isCompact={isCompact} />
            <SettingsSection items={accountSettings} title="Account" />
            <SettingsSection items={appSettings} title="App" />
            <Pressable
              accessibilityLabel="Sign Out"
              accessibilityRole="button"
              onPress={handleSignOut}
              style={({ pressed }) => [
                styles.signOutButton,
                pressed && styles.signOutPressed
              ]}
            >
              <MaterialIcons color={colors.danger} name="logout" size={20} />
              <Text style={styles.signOutText}>Sign Out</Text>
            </Pressable>
          </View>
        </ScrollView>
        <ProfileBottomNav
          onNavigate={navigateTo}
        />
      </View>
    </ScreenContainer>
  );
}

function UserSummaryCard() {
  return (
    <View style={styles.card}>
      <View style={styles.avatar}>
        <MaterialIcons color={colors.muted} name="person" size={34} />
      </View>
      <View style={styles.userTextWrap}>
        <Text numberOfLines={1} style={styles.userName}>
          {profileOverview.user.fullName}
        </Text>
        <Text numberOfLines={1} style={styles.userEmail}>
          {profileOverview.user.email}
        </Text>
        <View style={styles.planBadge}>
          <Text style={styles.planBadgeText}>{profileOverview.user.plan}</Text>
        </View>
      </View>
    </View>
  );
}

function BudgetSummaryCard() {
  const { monthlyBudget } = profileOverview;

  return (
    <View style={styles.budgetCard}>
      <View style={styles.budgetHeader}>
        <View>
          <Text style={styles.cardKicker}>Monthly Budget</Text>
          <Text adjustsFontSizeToFit numberOfLines={1} style={styles.budgetValue}>
            {monthlyBudget.target}
          </Text>
        </View>
        <View style={styles.monthBadge}>
          <Text style={styles.monthBadgeText}>Current Month</Text>
        </View>
      </View>
      <View style={styles.progressBlock}>
        <View style={styles.progressMeta}>
          <Text style={styles.progressLabel}>{monthlyBudget.spent} spent</Text>
          <Text style={styles.progressLabel}>{monthlyBudget.usagePercent}%</Text>
        </View>
        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              { width: `${monthlyBudget.usagePercent}%` }
            ]}
          />
        </View>
      </View>
    </View>
  );
}

function FinancialSummary({ isCompact }: { isCompact: boolean }) {
  return (
    <View style={[styles.summaryGrid, isCompact && styles.summaryGridCompact]}>
      {profileOverview.financialSummary.map((item) => (
        <View key={item.label} style={styles.summaryTile}>
          <Text style={styles.summaryLabel}>{item.label}</Text>
          <Text adjustsFontSizeToFit numberOfLines={1} style={styles.summaryValue}>
            {item.value}
          </Text>
        </View>
      ))}
    </View>
  );
}

function SettingsSection({ items, title }: { items: SettingItem[]; title: string }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.settingsCard}>
        {items.map((item, index) => (
          <SettingsListItem
            item={item}
            key={item.label}
            showDivider={index < items.length - 1}
          />
        ))}
      </View>
    </View>
  );
}

function SettingsListItem({
  item,
  showDivider
}: {
  item: SettingItem;
  showDivider: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={item.disabled}
      onPress={item.onPress}
      style={({ pressed }) => [
        styles.settingRow,
        showDivider && styles.settingDivider,
        item.disabled && styles.settingDisabled,
        pressed && !item.disabled && styles.settingPressed
      ]}
    >
      <View style={styles.settingLabelWrap}>
        <MaterialIcons color={colors.primary} name={item.icon} size={22} />
        <Text numberOfLines={1} style={styles.settingLabel}>
          {item.label}
        </Text>
      </View>
      <View style={styles.settingTrailing}>
        {item.badge ? (
          <View style={styles.comingSoonBadge}>
            <Text style={styles.comingSoonText}>{item.badge}</Text>
          </View>
        ) : null}
        <MaterialIcons color={colors.muted} name="chevron-right" size={20} />
      </View>
    </Pressable>
  );
}

function ProfileBottomNav({
  onNavigate
}: {
  onNavigate: (routeName: keyof RootStackParamList) => void;
}) {
  const items: Array<{
    label: string;
    icon: keyof typeof MaterialIcons.glyphMap;
    route: keyof RootStackParamList;
    active?: boolean;
  }> = [
    { label: "Dashboard", icon: "dashboard", route: routes.dashboard },
    { label: "Add", icon: "add-circle-outline", route: routes.addExpense },
    { label: "Budget", icon: "account-balance-wallet", route: routes.budget },
    { label: "Insights", icon: "insights", route: routes.insights },
    { label: "Profile", icon: "person", route: routes.profile, active: true }
  ];

  return (
    <View style={styles.bottomNav}>
      {items.map((item) => (
        <Pressable
          accessibilityRole="button"
          key={item.label}
          onPress={() => onNavigate(item.route)}
          style={({ pressed }) => [
            styles.navItem,
            item.active && styles.navItemActive,
            pressed && styles.navItemPressed
          ]}
        >
          <MaterialIcons
            color={item.active ? colors.surface : colors.secondary}
            name={item.icon}
            size={22}
          />
          <Text
            numberOfLines={1}
            style={[
              styles.navLabel,
              item.active && styles.navLabelActive
            ]}
          >
            {item.label}
          </Text>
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
    paddingBottom: 104
  },
  compactScrollContent: {
    paddingBottom: 96
  },
  content: {
    gap: spacing.md,
    maxWidth: 448,
    width: "100%"
  },
  card: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    gap: spacing.md,
    padding: 20,
    shadowColor: colors.text,
    shadowOffset: { height: 2, width: 0 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2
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
  planBadge: {
    alignSelf: "flex-start",
    backgroundColor: colors.primaryMuted,
    borderRadius: 4,
    marginTop: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3
  },
  planBadgeText: {
    color: "#00522f",
    fontFamily: fonts.label,
    fontSize: 10,
    fontWeight: "700",
    lineHeight: 14,
    textTransform: "uppercase"
  },
  budgetCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    gap: spacing.md,
    padding: 20,
    shadowColor: colors.text,
    shadowOffset: { height: 2, width: 0 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2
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
    padding: spacing.md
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
    fontSize: 16,
    fontWeight: "600",
    lineHeight: 22,
    marginTop: 4
  },
  section: {
    gap: spacing.sm,
    marginTop: spacing.xs
  },
  sectionTitle: {
    color: colors.muted,
    fontFamily: fonts.label,
    fontSize: 14,
    fontWeight: "600",
    lineHeight: 20,
    paddingHorizontal: spacing.xs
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
    justifyContent: "space-between",
    minHeight: 56,
    paddingHorizontal: spacing.md,
    paddingVertical: 14
  },
  settingDivider: {
    borderBottomColor: colors.border,
    borderBottomWidth: StyleSheet.hairlineWidth
  },
  settingDisabled: {
    opacity: 0.62
  },
  settingPressed: {
    backgroundColor: colors.surfaceLow,
    transform: [{ scale: 0.99 }]
  },
  settingLabelWrap: {
    alignItems: "center",
    flex: 1,
    flexDirection: "row",
    gap: 12,
    minWidth: 0
  },
  settingLabel: {
    color: colors.text,
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 19
  },
  settingTrailing: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.sm,
    marginLeft: spacing.sm
  },
  comingSoonBadge: {
    backgroundColor: "#d3e4fe",
    borderRadius: 4,
    paddingHorizontal: 5,
    paddingVertical: 3
  },
  comingSoonText: {
    color: colors.muted,
    fontFamily: fonts.label,
    fontSize: 8,
    fontWeight: "700",
    lineHeight: 10,
    textTransform: "uppercase"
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
  },
  bottomNav: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 0,
    borderWidth: 1,
    bottom: -spacing.md,
    flexDirection: "row",
    gap: 2,
    justifyContent: "space-around",
    left: -spacing.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    position: "absolute",
    right: -spacing.md,
    shadowColor: colors.text,
    shadowOffset: { height: -2, width: 0 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 8
  },
  navItem: {
    alignItems: "center",
    borderRadius: 999,
    flex: 1,
    gap: 2,
    justifyContent: "center",
    maxWidth: 84,
    minHeight: 48,
    paddingHorizontal: 6,
    paddingVertical: 4
  },
  navItemActive: {
    backgroundColor: colors.primaryContainer,
    flex: 1.2
  },
  navItemPressed: {
    opacity: 0.74,
    transform: [{ scale: 0.96 }]
  },
  navLabel: {
    color: colors.secondary,
    fontFamily: fonts.label,
    fontSize: 8,
    fontWeight: "500",
    lineHeight: 12
  },
  navLabelActive: {
    color: colors.surface,
    fontWeight: "700"
  },
  headerIconPressed: {
    opacity: 0.7,
    transform: [{ scale: 0.96 }]
  }
});
