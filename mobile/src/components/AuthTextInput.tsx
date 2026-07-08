import type { TextInputProps } from "react-native";
import type { ReactNode } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { colors, fonts, spacing } from "../constants/theme";

type AuthTextInputProps = TextInputProps & {
  label: string;
  labelAction?: ReactNode;
};

export function AuthTextInput({
  label,
  labelAction,
  style,
  ...props
}: AuthTextInputProps) {
  return (
    <View style={styles.field}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>{label}</Text>
        {labelAction}
      </View>
      <TextInput
        placeholderTextColor="#7c8d84"
        style={[styles.input, style]}
        {...props}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: spacing.xs
  },
  labelRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between"
  },
  label: {
    color: colors.text,
    fontFamily: fonts.label,
    fontSize: 12,
    fontWeight: "500",
    lineHeight: 16
  },
  input: {
    backgroundColor: colors.surfaceLow,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    color: colors.text,
    fontFamily: fonts.body,
    fontSize: 14,
    fontWeight: "400",
    lineHeight: 20,
    minHeight: 48,
    paddingHorizontal: spacing.md,
    paddingVertical: 12
  }
});
