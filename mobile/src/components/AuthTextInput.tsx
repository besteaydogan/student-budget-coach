import type { TextInputProps } from "react-native";
import type { ReactNode } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { colors, fonts, spacing } from "../constants/theme";

type AuthTextInputProps = TextInputProps & {
  label: string;
  labelAction?: ReactNode;
  trailing?: ReactNode;
};

export function AuthTextInput({
  label,
  labelAction,
  style,
  trailing,
  ...props
}: AuthTextInputProps) {
  return (
    <View style={styles.field}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>{label}</Text>
        {labelAction}
      </View>
      <View>
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor="#7c8d84"
          style={[styles.input, trailing ? styles.inputWithTrailing : null, style]}
          {...props}
        />
        {trailing ? <View style={styles.trailing}>{trailing}</View> : null}
      </View>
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
  },
  inputWithTrailing: {
    paddingRight: 48
  },
  trailing: {
    bottom: 0,
    justifyContent: "center",
    position: "absolute",
    right: 12,
    top: 0
  }
});
