import { MaterialIcons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { colors, fonts, spacing } from "../constants/theme";

/** Result of a save: shown above the buttons of a form. */
export function FormMessage({
  message,
  tone
}: {
  message: string;
  tone: "error" | "success";
}) {
  if (!message) {
    return null;
  }

  const isError = tone === "error";

  return (
    <View
      accessibilityRole="alert"
      style={[styles.box, isError && styles.errorBox]}
    >
      <MaterialIcons
        color={isError ? colors.danger : colors.primary}
        name={isError ? "error-outline" : "check-circle"}
        size={20}
      />
      <Text style={[styles.text, isError && styles.errorText]}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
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
  errorBox: {
    backgroundColor: colors.dangerSurface,
    borderColor: colors.danger
  },
  text: {
    color: "#00522f",
    flex: 1,
    fontFamily: fonts.bodyMedium,
    fontSize: 13,
    lineHeight: 18
  },
  errorText: {
    color: colors.danger
  }
});
