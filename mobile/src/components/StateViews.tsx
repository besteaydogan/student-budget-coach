import { MaterialIcons } from "@expo/vector-icons";
import type { ReactNode } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { strings } from "../constants/strings";
import { colors, fonts, spacing } from "../constants/theme";

type MaterialIconName = keyof typeof MaterialIcons.glyphMap;

export function LoadingState({ label = strings.common.loading }: { label?: string }) {
  return (
    <View accessibilityLiveRegion="polite" style={styles.container}>
      <ActivityIndicator color={colors.primary} size="large" />
      <Text style={styles.message}>{label}</Text>
    </View>
  );
}

export function ErrorState({
  message,
  onRetry
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <MessageState
      action={{ label: strings.common.tryAgain, onPress: onRetry }}
      icon={<MaterialIcons color={colors.danger} name="error-outline" size={40} />}
      message={message}
      role="alert"
      title={strings.common.somethingWentWrong}
    />
  );
}

export function EmptyState({
  action,
  icon = "inbox",
  message,
  title
}: {
  action?: StateAction;
  icon?: MaterialIconName;
  message: string;
  title: string;
}) {
  return (
    <MessageState
      action={action}
      icon={<MaterialIcons color={colors.primary} name={icon} size={40} />}
      message={message}
      title={title}
    />
  );
}

type StateAction = {
  label: string;
  onPress: () => void;
};

function MessageState({
  action,
  icon,
  message,
  role,
  title
}: {
  action?: StateAction;
  icon: ReactNode;
  message: string;
  role?: "alert";
  title: string;
}) {
  return (
    <View role={role} style={styles.container}>
      {icon}
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      {action ? (
        <Pressable
          accessibilityRole="button"
          onPress={action.onPress}
          style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
        >
          <Text style={styles.buttonText}>{action.label}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    gap: spacing.sm,
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl
  },
  title: {
    color: colors.text,
    fontFamily: fonts.headline,
    fontSize: 18,
    lineHeight: 24,
    textAlign: "center"
  },
  message: {
    color: colors.muted,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center"
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    marginTop: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: 12
  },
  buttonPressed: {
    opacity: 0.78
  },
  buttonText: {
    color: colors.surface,
    fontFamily: fonts.label,
    fontSize: 14,
    lineHeight: 20
  }
});
