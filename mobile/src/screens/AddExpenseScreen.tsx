import { MaterialIcons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useLayoutEffect, useMemo, useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions
} from "react-native";
import { colors, fonts, spacing } from "../constants/theme";
import { routes } from "../navigation/routes";
import type { ExpenseCategory } from "../types/api";
import type { RootStackParamList } from "../types/navigation";

type AddExpenseScreenProps = NativeStackScreenProps<
  RootStackParamList,
  "AddExpense"
>;

type ExpenseCategoryOption = {
  label: string;
  value: ExpenseCategory;
  icon: keyof typeof MaterialIcons.glyphMap;
};

type ExpenseFormErrors = {
  amount?: string;
  category?: string;
  date?: string;
};

const expenseCategories: ExpenseCategoryOption[] = [
  { label: "Food", value: "food", icon: "restaurant" },
  { label: "Transport", value: "transport", icon: "commute" },
  { label: "Social", value: "social", icon: "celebration" },
  { label: "Bills", value: "bills", icon: "receipt-long" },
  { label: "Education", value: "education", icon: "school" },
  { label: "Rent", value: "rent", icon: "home" },
  { label: "Groceries", value: "groceries", icon: "local-grocery-store" },
  { label: "Other", value: "other", icon: "more-horiz" }
];

const profileImageUri =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuBRpVu0e4YMy3G_mjm9bfiyp4sOr9soKcLgNomccMyHXsKHqIc9be-2PJ8knGfv9P5cB1saPW0yxiXui67eR7y4lVUGlj6rQ92_raglG4mtMErW4-vBLKHLYUmRZ9JxnlW0smT9WhbnevBVhiFaF8z7XeqIxZbatCaCy4t-Yu6Q2D19mbL4z1K0LNTU5onWjPIrveoWcPgNslKMYUcBxPv6JaiViE_0QvaGctqcbEmyNdooK19NHDPblw";

function getTodayInputValue() {
  return new Date().toISOString().slice(0, 10);
}

function parseAmount(value: string) {
  return Number(value.replace(",", "."));
}

export function AddExpenseScreen({ navigation }: AddExpenseScreenProps) {
  const { width } = useWindowDimensions();
  const isNarrow = width < 360;
  const contentWidth = Math.min(width - spacing.md * 2, 448);
  const chipSize = Math.max(84, Math.floor((contentWidth - 24) / 3));
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [date, setDate] = useState(getTodayInputValue);
  const [description, setDescription] = useState("");
  const [errors, setErrors] = useState<ExpenseFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const selectedCategoryLabel = useMemo(
    () => expenseCategories.find((item) => item.value === category)?.label,
    [category]
  );

  useLayoutEffect(() => {
    navigation.setOptions({
      headerShown: false
    });
  }, [navigation]);

  function validateForm() {
    const nextErrors: ExpenseFormErrors = {};
    const normalizedAmount = amount.trim();
    const numericAmount = parseAmount(normalizedAmount);

    if (!normalizedAmount) {
      nextErrors.amount = "Amount is required.";
    } else if (!Number.isFinite(numericAmount)) {
      nextErrors.amount = "Amount must be numeric.";
    } else if (numericAmount <= 0) {
      nextErrors.amount = "Amount must be greater than 0.";
    }

    if (!category) {
      nextErrors.category = "Choose a category.";
    }

    if (!date.trim()) {
      nextErrors.date = "Date is required.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit() {
    setSuccessMessage("");

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    await new Promise((resolve) => {
      setTimeout(resolve, 450);
    });

    // TODO: Wire expenseApi.createExpense here when backend integration is in scope.
    setIsSubmitting(false);
    setSuccessMessage(
      `${selectedCategoryLabel ?? "Expense"} saved as a mock expense.`
    );
  }

  function handleCancel() {
    if (navigation.canGoBack()) {
      navigation.goBack();
      return;
    }

    navigation.navigate(routes.dashboard);
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.screen}
      >
        <TopAppBar navigation={navigation} />
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            isNarrow && styles.scrollContentNarrow
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.content, { maxWidth: contentWidth }]}>
            <View style={styles.header}>
              <Text style={styles.title}>Add Expense</Text>
              <Text style={styles.subtitle}>
                Track your spending to stay on budget.
              </Text>
            </View>

            <View style={styles.amountCard}>
              <Text style={styles.amountLabel}>Amount</Text>
              <View style={styles.amountInputRow}>
                <Text style={styles.currencySymbol}>$</Text>
                <TextInput
                  accessibilityLabel="Amount"
                  keyboardType="decimal-pad"
                  onChangeText={(value) => {
                    setAmount(value);
                    setErrors((current) => ({ ...current, amount: undefined }));
                    setSuccessMessage("");
                  }}
                  placeholder="0.00"
                  placeholderTextColor="#9aa8a0"
                  returnKeyType="done"
                  style={[styles.amountInput, isNarrow && styles.amountInputNarrow]}
                  value={amount}
                />
              </View>
              <FormErrorText message={errors.amount} />
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Category</Text>
              <View style={styles.categoryGrid}>
                {expenseCategories.map((item) => (
                  <CategoryChip
                    category={item}
                    key={item.value}
                    onPress={() => {
                      setCategory(item.value);
                      setErrors((current) => ({
                        ...current,
                        category: undefined
                      }));
                      setSuccessMessage("");
                    }}
                    selected={category === item.value}
                    width={chipSize}
                  />
                ))}
              </View>
              <FormErrorText message={errors.category} />
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Date</Text>
              <View style={styles.fieldWrap}>
                <MaterialIcons
                  color={colors.muted}
                  name="calendar-today"
                  size={20}
                />
                <TextInput
                  accessibilityLabel="Date"
                  inputMode="numeric"
                  onChangeText={(value) => {
                    setDate(value);
                    setErrors((current) => ({ ...current, date: undefined }));
                    setSuccessMessage("");
                  }}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor="#7a887f"
                  style={styles.fieldInput}
                  value={date}
                />
              </View>
              <FormErrorText message={errors.date} />
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Notes</Text>
              <TextInput
                accessibilityLabel="Description"
                multiline
                onChangeText={(value) => {
                  setDescription(value);
                  setSuccessMessage("");
                }}
                placeholder="What was this for?"
                placeholderTextColor="#7a887f"
                style={[styles.notesInput, isNarrow && styles.notesInputNarrow]}
                textAlignVertical="top"
                value={description}
              />
            </View>

            {successMessage ? (
              <View accessibilityRole="alert" style={styles.successBox}>
                <MaterialIcons
                  color={colors.primary}
                  name="check-circle"
                  size={20}
                />
                <Text style={styles.successText}>{successMessage}</Text>
              </View>
            ) : null}

            <View style={styles.actions}>
              <Pressable
                accessibilityRole="button"
                disabled={isSubmitting}
                onPress={handleSubmit}
                style={({ pressed }) => [
                  styles.saveButton,
                  isSubmitting && styles.disabledButton,
                  pressed && !isSubmitting && styles.pressedButton
                ]}
              >
                <MaterialIcons color={colors.surface} name="check-circle" size={20} />
                <Text style={styles.saveButtonText}>
                  {isSubmitting ? "Saving..." : "Save Expense"}
                </Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                onPress={handleCancel}
                style={({ pressed }) => [
                  styles.cancelButton,
                  pressed && styles.cancelButtonPressed
                ]}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
        <BottomNav navigation={navigation} />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function TopAppBar({
  navigation
}: {
  navigation: AddExpenseScreenProps["navigation"];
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
  navigation: AddExpenseScreenProps["navigation"];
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

function CategoryChip({
  category,
  onPress,
  selected,
  width
}: {
  category: ExpenseCategoryOption;
  onPress: () => void;
  selected: boolean;
  width: number;
}) {
  return (
    <Pressable
      accessibilityLabel={category.label}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.categoryChip,
        { width },
        selected && styles.categoryChipSelected,
        pressed && styles.categoryChipPressed
      ]}
    >
      <MaterialIcons
        color={selected ? colors.surface : colors.primary}
        name={category.icon}
        size={22}
      />
      <Text
        adjustsFontSizeToFit
        numberOfLines={1}
        style={[
          styles.categoryChipText,
          selected && styles.categoryChipTextSelected
        ]}
      >
        {category.label}
      </Text>
    </Pressable>
  );
}

function FormErrorText({ message }: { message?: string }) {
  if (!message) {
    return null;
  }

  return <Text style={styles.errorText}>{message}</Text>;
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
  scrollContentNarrow: {
    paddingBottom: 108
  },
  content: {
    gap: spacing.lg,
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
  amountCard: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: 12,
    gap: spacing.sm,
    justifyContent: "center",
    minHeight: 156,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    shadowColor: colors.text,
    shadowOffset: { height: 4, width: 0 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 3
  },
  amountLabel: {
    color: colors.muted,
    fontFamily: fonts.label,
    fontSize: 14,
    fontWeight: "600",
    lineHeight: 20
  },
  amountInputRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    minWidth: 212
  },
  currencySymbol: {
    color: colors.primary,
    fontFamily: fonts.headline,
    fontSize: 32,
    fontWeight: "700",
    lineHeight: 40,
    marginRight: 4
  },
  amountInput: {
    color: colors.text,
    fontFamily: fonts.headlineStrong,
    fontSize: 48,
    fontWeight: "800",
    lineHeight: 56,
    minWidth: 0,
    padding: 0,
    textAlign: "center",
    width: 170
  },
  amountInputNarrow: {
    fontSize: 42,
    lineHeight: 50,
    width: 154
  },
  section: {
    gap: spacing.sm
  },
  sectionLabel: {
    color: colors.muted,
    fontFamily: fonts.label,
    fontSize: 14,
    fontWeight: "600",
    lineHeight: 20
  },
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12
  },
  categoryChip: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 12,
    borderWidth: 1,
    gap: 5,
    justifyContent: "center",
    minHeight: 76,
    paddingHorizontal: 6,
    paddingVertical: 12
  },
  categoryChipSelected: {
    backgroundColor: colors.primaryContainer,
    borderColor: colors.primaryContainer
  },
  categoryChipPressed: {
    opacity: 0.76,
    transform: [{ scale: 0.98 }]
  },
  categoryChipText: {
    color: colors.text,
    fontFamily: fonts.label,
    fontSize: 12,
    fontWeight: "500",
    lineHeight: 16,
    maxWidth: "100%"
  },
  categoryChipTextSelected: {
    color: colors.surface,
    fontWeight: "700"
  },
  fieldWrap: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    gap: spacing.sm,
    minHeight: 50,
    paddingHorizontal: 12,
    shadowColor: colors.text,
    shadowOffset: { height: 2, width: 0 },
    shadowOpacity: 0.04,
    shadowRadius: 5,
    elevation: 1
  },
  fieldInput: {
    color: colors.text,
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 20,
    minWidth: 0,
    paddingVertical: 12
  },
  notesInput: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    color: colors.text,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 20,
    minHeight: 92,
    paddingHorizontal: 12,
    paddingVertical: 12,
    shadowColor: colors.text,
    shadowOffset: { height: 2, width: 0 },
    shadowOpacity: 0.04,
    shadowRadius: 5,
    elevation: 1
  },
  notesInputNarrow: {
    minHeight: 84
  },
  errorText: {
    color: colors.danger,
    fontFamily: fonts.bodyMedium,
    fontSize: 12,
    lineHeight: 16
  },
  successBox: {
    alignItems: "center",
    backgroundColor: colors.primaryMuted,
    borderColor: "#73db9e",
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    gap: spacing.sm,
    paddingHorizontal: 12,
    paddingVertical: 10
  },
  successText: {
    color: "#00522f",
    flex: 1,
    fontFamily: fonts.bodyMedium,
    fontSize: 13,
    lineHeight: 18
  },
  actions: {
    gap: 12,
    paddingTop: spacing.sm
  },
  saveButton: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: 8,
    flexDirection: "row",
    gap: spacing.sm,
    justifyContent: "center",
    minHeight: 50,
    paddingHorizontal: spacing.md,
    paddingVertical: 13,
    shadowColor: colors.text,
    shadowOffset: { height: 2, width: 0 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2
  },
  disabledButton: {
    opacity: 0.65
  },
  pressedButton: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }]
  },
  saveButtonText: {
    color: colors.surface,
    fontFamily: fonts.headline,
    fontSize: 18,
    fontWeight: "600",
    lineHeight: 24
  },
  cancelButton: {
    alignItems: "center",
    backgroundColor: "transparent",
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    justifyContent: "center",
    minHeight: 50,
    paddingHorizontal: spacing.md,
    paddingVertical: 13
  },
  cancelButtonPressed: {
    backgroundColor: colors.surfaceLow,
    transform: [{ scale: 0.98 }]
  },
  cancelButtonText: {
    color: colors.muted,
    fontFamily: fonts.label,
    fontSize: 14,
    fontWeight: "600",
    lineHeight: 20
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
