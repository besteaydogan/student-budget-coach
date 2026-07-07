import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, spacing } from "../constants/theme";

type Action = {
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary";
};

type PlaceholderActionsProps = {
  actions: Action[];
};

export function PlaceholderActions({ actions }: PlaceholderActionsProps) {
  return (
    <View style={styles.actions}>
      {actions.map((action) => (
        <Pressable
          key={action.label}
          accessibilityRole="button"
          onPress={action.onPress}
          style={({ pressed }) => [
            styles.button,
            action.variant === "secondary" && styles.secondaryButton,
            pressed && styles.pressed
          ]}
        >
          <Text
            style={[
              styles.buttonText,
              action.variant === "secondary" && styles.secondaryButtonText
            ]}
          >
            {action.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  actions: {
    gap: spacing.sm,
    marginTop: spacing.lg
  },
  button: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    paddingVertical: 12
  },
  secondaryButton: {
    backgroundColor: colors.primaryMuted
  },
  buttonText: {
    color: colors.surface,
    fontSize: 16,
    fontWeight: "700"
  },
  secondaryButtonText: {
    color: colors.primary
  },
  pressed: {
    opacity: 0.75
  }
});
