import { Pressable, StyleSheet, Text, View } from "react-native";
import { strings } from "../constants/strings";
import { colors, fonts, spacing } from "../constants/theme";

type SocialButtonProps = {
  label: string;
  loading?: boolean;
  onPress: () => void | Promise<void>;
};

export function SocialButton({
  label,
  loading = false,
  onPress
}: SocialButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        loading && styles.disabled,
        pressed && !loading && styles.pressed
      ]}
    >
      <View style={styles.googleMark} accessibilityElementsHidden>
        <Text style={[styles.googleLetter, styles.googleBlue]}>G</Text>
      </View>
      <Text style={styles.text}>{loading ? strings.common.pleaseWait : label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    gap: spacing.sm,
    justifyContent: "center",
    minHeight: 50,
    paddingHorizontal: spacing.md,
    paddingVertical: 13
  },
  disabled: {
    opacity: 0.65
  },
  pressed: {
    backgroundColor: colors.surfaceLow
  },
  googleMark: {
    alignItems: "center",
    height: 20,
    justifyContent: "center",
    width: 20
  },
  googleLetter: {
    fontFamily: fonts.headline,
    fontSize: 18,
    fontWeight: "700",
    lineHeight: 20
  },
  googleBlue: {
    color: "#4285f4"
  },
  text: {
    color: colors.text,
    fontFamily: fonts.label,
    fontSize: 14,
    fontWeight: "600",
    lineHeight: 20
  }
});
