import { Pressable, StyleSheet, Text } from "react-native";
import { strings } from "../constants/strings";
import { colors, fonts, spacing } from "../constants/theme";

type PrimaryButtonProps = {
  label: string;
  loadingLabel?: string;
  disabled?: boolean;
  loading?: boolean;
  onPress: () => void | Promise<void>;
};

export function PrimaryButton({
  label,
  loadingLabel = strings.common.pleaseWait,
  disabled = false,
  loading = false,
  onPress
}: PrimaryButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        isDisabled && styles.disabled,
        pressed && !isDisabled && styles.pressed
      ]}
    >
      <Text style={styles.text}>{loading ? loadingLabel : label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: 8,
    minHeight: 50,
    justifyContent: "center",
    paddingHorizontal: spacing.md,
    paddingVertical: 13
  },
  disabled: {
    opacity: 0.65
  },
  pressed: {
    opacity: 0.78
  },
  text: {
    color: colors.surface,
    fontFamily: fonts.label,
    fontSize: 14,
    fontWeight: "600",
    lineHeight: 20
  }
});
