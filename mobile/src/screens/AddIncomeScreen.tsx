import { MaterialIcons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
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
import { DateField } from "../components/DateField";
import { FormMessage } from "../components/FormMessage";
import { TopAppBar } from "../components/TopAppBar";
import { incomeTypes, type IncomeType } from "../constants/incomeTypes";
import { strings } from "../constants/strings";
import { colors, fonts, spacing } from "../constants/theme";
import { NOTE_MAX_LENGTH, useTransactionForm } from "../hooks/useTransactionForm";
import { routes } from "../navigation/routes";
import {
  createIncome,
  deleteIncome,
  updateIncome
} from "../services/incomeApi";
import type { IncomeSource } from "../types/api";
import type { RootStackParamList } from "../types/navigation";
import { confirmDestructive } from "../utils/confirm";

type AddIncomeScreenProps = NativeStackScreenProps<
  RootStackParamList,
  "AddIncome"
>;

export function AddIncomeScreen({ navigation, route }: AddIncomeScreenProps) {
  const editing = route.params?.transaction;
  const { width } = useWindowDimensions();
  const isNarrow = width < 360;
  const contentWidth = Math.min(width - spacing.md * 2, 448);
  const typeChipWidth = Math.floor((contentWidth - 12) / 2);
  const form = useTransactionForm<IncomeSource>({
    initial: editing && {
      amount: editing.amount,
      date: editing.transaction_date,
      note: editing.note,
      option: editing.source ?? "other"
    },
    onDone: closeForm,
    optionRequiredMessage: strings.incomeForm.typeRequired,
    remove: editing && (() => deleteIncome(editing.id)),
    resource: "income",
    save: ({ amount, date, note, option }) => {
      const input = { amount, source: option, income_date: date, note };
      return editing ? updateIncome(editing.id, input) : createIncome(input);
    },
    savedMessage: strings.incomeForm.saved
  });

  function handleDelete() {
    confirmDestructive({
      confirmLabel: strings.common.delete,
      message: strings.form.deleteMessage,
      onConfirm: () => void form.removeRecord(),
      title: strings.incomeForm.deleteTitle
    });
  }

  function closeForm() {
    if (navigation.canGoBack()) {
      navigation.goBack();
      return;
    }

    navigation.navigate(routes.main, { screen: routes.dashboard });
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.screen}
      >
        <TopAppBar />
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.content, { maxWidth: contentWidth }]}>
            <View style={styles.header}>
              <Text style={styles.title}>
                {editing ? strings.incomeForm.edit : strings.common.addIncome}
              </Text>
              <Text style={styles.subtitle}>
                {editing
                  ? strings.form.editSubtitle
                  : strings.incomeForm.subtitle}
              </Text>
            </View>

            <View style={styles.amountPanel}>
              <Text style={styles.amountLabel}>{strings.form.amount}</Text>
              <View style={styles.amountInputRow}>
                <Text style={styles.currencySymbol}>₺</Text>
                <TextInput
                  accessibilityLabel={strings.form.amount}
                  editable={!form.isSubmitting}
                  keyboardType="decimal-pad"
                  onChangeText={form.changeAmount}
                  placeholder="0,00"
                  placeholderTextColor="#73db9e"
                  returnKeyType="done"
                  style={[styles.amountInput, isNarrow && styles.amountInputNarrow]}
                  value={form.amount}
                />
              </View>
              <FormErrorText message={form.errors.amount} />
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionLabel}>{strings.incomeForm.type}</Text>
              <View style={styles.typeGrid}>
                {incomeTypes.map((item) => (
                  <IncomeTypeChip
                    incomeType={item}
                    key={item.value}
                    disabled={form.isSubmitting}
                    onPress={() => form.changeOption(item.value)}
                    selected={form.option === item.value}
                    width={typeChipWidth}
                  />
                ))}
              </View>
              <FormErrorText message={form.errors.option} />
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionLabel}>{strings.form.date}</Text>
              <DateField
                disabled={form.isSubmitting}
                onChange={form.changeDate}
                value={form.date}
              />
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionLabel}>{strings.form.note}</Text>
              <View style={styles.notesWrap}>
                <MaterialIcons color={colors.muted} name="edit-note" size={22} />
                <TextInput
                  accessibilityLabel={strings.form.note}
                  editable={!form.isSubmitting}
                  maxLength={NOTE_MAX_LENGTH}
                  multiline
                  onChangeText={form.changeNote}
                  placeholder={strings.incomeForm.notePlaceholder}
                  placeholderTextColor="#7a887f"
                  style={[styles.notesInput, isNarrow && styles.notesInputNarrow]}
                  textAlignVertical="top"
                  value={form.note}
                />
              </View>
            </View>

            <FormMessage message={form.errorMessage} tone="error" />
            <FormMessage message={form.successMessage} tone="success" />

            <View style={styles.actions}>
              <Pressable
                accessibilityRole="button"
                disabled={form.isSubmitting}
                onPress={form.submit}
                style={({ pressed }) => [
                  styles.saveButton,
                  form.isSubmitting && styles.disabledButton,
                  pressed && !form.isSubmitting && styles.pressedButton
                ]}
              >
                <Text style={styles.saveButtonText}>
                  {form.isSubmitting && !form.isRemoving
                    ? strings.common.saving
                    : editing
                      ? strings.form.saveChanges
                      : strings.incomeForm.save}
                </Text>
              </Pressable>

              {editing ? (
                <Pressable
                  accessibilityRole="button"
                  disabled={form.isSubmitting}
                  onPress={handleDelete}
                  style={({ pressed }) => [
                    styles.cancelButton,
                    styles.deleteButton,
                    form.isSubmitting && styles.disabledButton,
                    pressed && styles.cancelButtonPressed
                  ]}
                >
                  <Text style={[styles.cancelButtonText, styles.deleteButtonText]}>
                    {form.isRemoving ? strings.common.deleting : strings.incomeForm.delete}
                  </Text>
                </Pressable>
              ) : null}

              <Pressable
                accessibilityRole="button"
                onPress={closeForm}
                style={({ pressed }) => [
                  styles.cancelButton,
                  pressed && styles.cancelButtonPressed
                ]}
              >
                <Text style={styles.cancelButtonText}>{strings.common.cancel}</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function IncomeTypeChip({
  incomeType,
  disabled,
  onPress,
  selected,
  width
}: {
  incomeType: IncomeType;
  disabled: boolean;
  onPress: () => void;
  selected: boolean;
  width: number;
}) {
  return (
    <Pressable
      accessibilityLabel={incomeType.label}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.typeChip,
        { width },
        selected && styles.typeChipSelected,
        pressed && styles.typeChipPressed
      ]}
    >
      <MaterialIcons
        color={selected ? colors.surface : colors.primary}
        name={incomeType.icon}
        size={22}
      />
      <Text
        adjustsFontSizeToFit
        numberOfLines={1}
        style={[styles.typeChipText, selected && styles.typeChipTextSelected]}
      >
        {incomeType.label}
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
  scrollContent: {
    alignItems: "center",
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.md,
    paddingTop: 20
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
  amountPanel: {
    alignItems: "center",
    gap: spacing.sm,
    justifyContent: "center",
    minHeight: 148,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.lg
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
    color: colors.primary,
    fontFamily: fonts.headlineStrong,
    fontSize: 40,
    fontWeight: "800",
    lineHeight: 48,
    minWidth: 0,
    padding: 0,
    textAlign: "center",
    width: 240
  },
  amountInputNarrow: {
    fontSize: 34,
    lineHeight: 42,
    width: 204
  },
  section: {
    gap: spacing.sm
  },
  sectionLabel: {
    color: colors.text,
    fontFamily: fonts.label,
    fontSize: 14,
    fontWeight: "600",
    lineHeight: 20
  },
  typeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12
  },
  typeChip: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    gap: spacing.sm,
    justifyContent: "center",
    minHeight: 82,
    paddingHorizontal: 8,
    paddingVertical: 14,
    shadowColor: colors.text,
    shadowOffset: { height: 2, width: 0 },
    shadowOpacity: 0.04,
    shadowRadius: 5,
    elevation: 1
  },
  typeChipSelected: {
    backgroundColor: colors.primaryContainer,
    borderColor: colors.primary
  },
  typeChipPressed: {
    opacity: 0.76,
    transform: [{ scale: 0.98 }]
  },
  typeChipText: {
    color: colors.text,
    fontFamily: fonts.bodyMedium,
    fontSize: 12,
    fontWeight: "500",
    lineHeight: 16,
    maxWidth: "100%",
    textAlign: "center"
  },
  typeChipTextSelected: {
    color: colors.surface,
    fontWeight: "700"
  },
  notesWrap: {
    alignItems: "flex-start",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    gap: spacing.sm,
    minHeight: 92,
    paddingHorizontal: 12,
    paddingTop: 12,
    shadowColor: colors.text,
    shadowOffset: { height: 2, width: 0 },
    shadowOpacity: 0.04,
    shadowRadius: 5,
    elevation: 1
  },
  notesInput: {
    color: colors.text,
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 20,
    minHeight: 78,
    minWidth: 0,
    padding: 0
  },
  notesInputNarrow: {
    minHeight: 70
  },
  errorText: {
    color: colors.danger,
    fontFamily: fonts.bodyMedium,
    fontSize: 12,
    lineHeight: 16
  },
  actions: {
    gap: 12,
    paddingTop: spacing.sm
  },
  saveButton: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: 999,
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
  deleteButton: {
    borderColor: colors.danger
  },
  deleteButtonText: {
    color: colors.danger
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
  }
});
