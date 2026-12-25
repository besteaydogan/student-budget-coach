import { MaterialIcons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { strings } from "../constants/strings";
import { colors, fonts, spacing } from "../constants/theme";
import type { YearMonthString } from "../types/api";
import { formatMonth, shiftMonth } from "../utils/date";

export function MonthSwitcher({
  month,
  onChange
}: {
  month: YearMonthString;
  onChange: (month: YearMonthString) => void;
}) {
  return (
    <View style={styles.row}>
      <StepButton
        icon="chevron-left"
        label={strings.months.previous}
        onPress={() => onChange(shiftMonth(month, -1))}
      />
      <Text accessibilityLiveRegion="polite" style={styles.month}>
        {formatMonth(month)}
      </Text>
      <StepButton
        icon="chevron-right"
        label={strings.months.next}
        onPress={() => onChange(shiftMonth(month, 1))}
      />
    </View>
  );
}

function StepButton({
  icon,
  label,
  onPress
}: {
  icon: "chevron-left" | "chevron-right";
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
    >
      <MaterialIcons color={colors.primary} name={icon} size={26} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    padding: spacing.xs
  },
  button: {
    alignItems: "center",
    borderRadius: 8,
    height: 44,
    justifyContent: "center",
    width: 44
  },
  buttonPressed: {
    backgroundColor: colors.surfaceLow
  },
  month: {
    color: colors.text,
    fontFamily: fonts.label,
    fontSize: 16,
    lineHeight: 24
  }
});
