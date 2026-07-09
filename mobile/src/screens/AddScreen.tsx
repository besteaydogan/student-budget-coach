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
  View
} from "react-native";
import { colors, fonts, spacing } from "../constants/theme";
import { routes } from "../navigation/routes";
import type { RootStackParamList } from "../types/navigation";

type AddScreenProps = NativeStackScreenProps<RootStackParamList, "Add">;

type AddOption = {
  title: string;
  description: string;
  icon: keyof typeof MaterialIcons.glyphMap;
  route: keyof RootStackParamList;
};

const profileImageUri =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuBRpVu0e4YMy3G_mjm9bfiyp4sOr9soKcLgNomccMyHXsKHqIc9be-2PJ8knGfv9P5cB1saPW0yxiXui67eR7y4lVUGlj6rQ92_raglG4mtMErW4-vBLKHLYUmRZ9JxnlW0smT9WhbnevBVhiFaF8z7XeqIxZbatCaCy4t-Yu6Q2D19mbL4z1K0LNTU5onWjPIrveoWcPgNslKMYUcBxPv6JaiViE_0QvaGctqcbEmyNdooK19NHDPblw";

const addOptions: AddOption[] = [
  {
    title: "Add Expense",
    description: "Track spending, category, date, and notes.",
    icon: "remove-circle",
    route: routes.addExpense
  },
  {
    title: "Add Income",
    description: "Record allowance, scholarship, jobs, or support.",
    icon: "add-circle",
    route: routes.addIncome
  }
];

export function AddScreen({ navigation }: AddScreenProps) {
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
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.content}>
            <View style={styles.header}>
              <Text style={styles.title}>Add</Text>
              <Text style={styles.subtitle}>
                Choose what kind of transaction you want to record.
              </Text>
            </View>

            <View style={styles.optionList}>
              {addOptions.map((item) => (
                <Pressable
                  accessibilityRole="button"
                  key={item.route}
                  onPress={() => navigation.navigate(item.route)}
                  style={({ pressed }) => [
                    styles.optionCard,
                    pressed && styles.optionCardPressed
                  ]}
                >
                  <View style={styles.optionIconWrap}>
                    <MaterialIcons
                      color={colors.primary}
                      name={item.icon}
                      size={28}
                    />
                  </View>
                  <View style={styles.optionTextWrap}>
                    <Text style={styles.optionTitle}>{item.title}</Text>
                    <Text style={styles.optionDescription}>
                      {item.description}
                    </Text>
                  </View>
                  <MaterialIcons
                    color={colors.secondary}
                    name="chevron-right"
                    size={24}
                  />
                </Pressable>
              ))}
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
  navigation: AddScreenProps["navigation"];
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

function BottomNav({
  navigation
}: {
  navigation: AddScreenProps["navigation"];
}) {
  const items: Array<{
    label: string;
    icon: keyof typeof MaterialIcons.glyphMap;
    route: keyof RootStackParamList;
    active?: boolean;
  }> = [
    { label: "Dashboard", icon: "dashboard", route: routes.dashboard },
    { label: "Add", icon: "add-circle", route: routes.add, active: true },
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
    borderRadius: 999,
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
  content: {
    gap: spacing.lg,
    maxWidth: 448,
    width: "100%"
  },
  header: {
    gap: 4
  },
  title: {
    color: colors.text,
    fontFamily: fonts.headline,
    fontSize: 32,
    fontWeight: "700",
    lineHeight: 40
  },
  subtitle: {
    color: colors.muted,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 20
  },
  optionList: {
    gap: 12
  },
  optionCard: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: "row",
    gap: spacing.md,
    minHeight: 96,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    shadowColor: colors.text,
    shadowOffset: { height: 2, width: 0 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2
  },
  optionCardPressed: {
    opacity: 0.76,
    transform: [{ scale: 0.98 }]
  },
  optionIconWrap: {
    alignItems: "center",
    backgroundColor: colors.primaryMuted,
    borderRadius: 999,
    height: 52,
    justifyContent: "center",
    width: 52
  },
  optionTextWrap: {
    flex: 1,
    gap: 3,
    minWidth: 0
  },
  optionTitle: {
    color: colors.text,
    fontFamily: fonts.headline,
    fontSize: 18,
    fontWeight: "700",
    lineHeight: 24
  },
  optionDescription: {
    color: colors.muted,
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 18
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
    paddingHorizontal: 8,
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
    maxWidth: 70,
    minHeight: 52,
    paddingHorizontal: 3,
    paddingVertical: 5
  },
  navItemActive: {
    backgroundColor: colors.primaryContainer,
    borderRadius: 999,
    maxWidth: 76,
    transform: [{ translateY: -8 }]
  },
  navItemPressed: {
    opacity: 0.72,
    transform: [{ scale: 0.96 }]
  },
  navLabel: {
    color: colors.secondary,
    fontFamily: fonts.label,
    fontSize: 10,
    fontWeight: "500",
    lineHeight: 14
  },
  navLabelActive: {
    color: "#f6fff5",
    fontWeight: "700"
  }
});
