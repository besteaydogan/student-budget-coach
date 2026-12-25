import { MaterialIcons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View
} from "react-native";
import { AuthCard } from "../components/AuthCard";
import { AuthTextInput } from "../components/AuthTextInput";
import { PrimaryButton } from "../components/PrimaryButton";
import { ScreenContainer } from "../components/ScreenContainer";
import { strings } from "../constants/strings";
import { colors, fonts, spacing } from "../constants/theme";
import { useAuthSession } from "../hooks/useAuthSession";
import { routes } from "../navigation/routes";
import {
  getAuthErrorMessage,
  loginWithEmail,
  sendPasswordReset
} from "../services/authService";
import type { RootStackParamList } from "../types/navigation";

type LoginScreenProps = NativeStackScreenProps<RootStackParamList, "Login">;

type PendingAction = "login" | "reset" | null;

export function LoginScreen({ navigation }: LoginScreenProps) {
  const { hasExpired } = useAuthSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(
    hasExpired ? strings.login.sessionEnded : ""
  );
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);

  async function run(
    action: Exclude<PendingAction, null>,
    task: () => Promise<void>
  ) {
    if (pendingAction) {
      return;
    }

    setError("");
    setNotice("");
    setPendingAction(action);

    try {
      await task();
    } catch (reason) {
      setError(getAuthErrorMessage(reason));
    } finally {
      setPendingAction(null);
    }
  }

  function handleSubmit() {
    const nextEmail = email.trim();

    if (!nextEmail) {
      setError(strings.login.emailRequired);
      return;
    }

    if (!password) {
      setError(strings.login.passwordRequired);
      return;
    }

    // The navigator switches to the app once the session changes.
    void run("login", () => loginWithEmail({ email: nextEmail, password }));
  }

  function handleForgotPassword() {
    const nextEmail = email.trim();

    if (!nextEmail) {
      setError(strings.login.emailForReset);
      return;
    }

    void run("reset", async () => {
      await sendPasswordReset(nextEmail);
      setNotice(strings.login.resetSent);
    });
  }

  return (
    <ScreenContainer>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <AuthCard>
            <View style={styles.header}>
              <View style={styles.brandMark}>
                <MaterialIcons color="#f6fff5" name="school" size={32} />
              </View>
              <Text style={styles.title}>{strings.appName}</Text>
              <Text style={styles.subtitle}>{strings.login.subtitle}</Text>
            </View>

            <View style={styles.form}>
              <AuthTextInput
                autoCapitalize="none"
                autoComplete="email"
                autoCorrect={false}
                keyboardType="email-address"
                label={strings.login.emailLabel}
                onChangeText={setEmail}
                placeholder={strings.login.emailPlaceholder}
                value={email}
              />
              <AuthTextInput
                autoCapitalize="none"
                autoComplete="current-password"
                label={strings.login.passwordLabel}
                labelAction={
                  <Pressable
                    accessibilityRole="button"
                    disabled={pendingAction !== null}
                    hitSlop={8}
                    onPress={handleForgotPassword}
                  >
                    <Text style={styles.linkText}>
                      {pendingAction === "reset" ? strings.login.sending : strings.login.forgot}
                    </Text>
                  </Pressable>
                }
                onChangeText={setPassword}
                onSubmitEditing={handleSubmit}
                placeholder="••••••••"
                returnKeyType="go"
                secureTextEntry={!isPasswordVisible}
                trailing={
                  <Pressable
                    accessibilityLabel={
                      isPasswordVisible ? strings.login.hidePassword : strings.login.showPassword
                    }
                    accessibilityRole="button"
                    hitSlop={8}
                    onPress={() => setIsPasswordVisible((current) => !current)}
                  >
                    <MaterialIcons
                      color={colors.muted}
                      name={isPasswordVisible ? "visibility-off" : "visibility"}
                      size={20}
                    />
                  </Pressable>
                }
                value={password}
              />

              {notice ? (
                <Text accessibilityLiveRegion="polite" style={styles.noticeText}>
                  {notice}
                </Text>
              ) : null}

              {error ? (
                <Text accessibilityRole="alert" style={styles.errorText}>
                  {error}
                </Text>
              ) : null}

              <PrimaryButton
                disabled={pendingAction !== null}
                label={strings.login.signIn}
                loading={pendingAction === "login"}
                loadingLabel={strings.login.signingIn}
                onPress={handleSubmit}
              />
            </View>

            <View style={styles.footer}>
              <Text style={styles.footerText}>{strings.login.noAccount}</Text>
              <Pressable
                accessibilityRole="button"
                hitSlop={8}
                onPress={() => navigation.navigate(routes.register)}
              >
                <Text style={styles.linkText}>{strings.login.signUp}</Text>
              </Pressable>
            </View>
          </AuthCard>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  keyboardView: {
    flex: 1
  },
  scrollContent: {
    alignItems: "center",
    flexGrow: 1,
    justifyContent: "center",
    paddingVertical: spacing.sm
  },
  header: {
    alignItems: "center"
  },
  brandMark: {
    alignItems: "center",
    backgroundColor: colors.primaryContainer,
    borderRadius: 32,
    height: 64,
    justifyContent: "center",
    marginBottom: spacing.md,
    width: 64
  },
  title: {
    color: colors.primary,
    fontFamily: fonts.headline,
    fontSize: 32,
    fontWeight: "700",
    letterSpacing: -0.64,
    lineHeight: 40,
    textAlign: "center"
  },
  subtitle: {
    color: colors.muted,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 20,
    marginTop: spacing.sm,
    textAlign: "center"
  },
  form: {
    gap: spacing.md,
    marginTop: spacing.xl
  },
  errorText: {
    backgroundColor: colors.dangerSurface,
    borderColor: colors.danger,
    borderRadius: 8,
    borderWidth: 1,
    color: colors.danger,
    fontFamily: fonts.bodyMedium,
    fontSize: 14,
    lineHeight: 20,
    padding: spacing.sm
  },
  noticeText: {
    backgroundColor: colors.primaryMuted,
    borderRadius: 8,
    color: colors.primary,
    fontFamily: fonts.bodyMedium,
    fontSize: 14,
    lineHeight: 20,
    padding: spacing.sm
  },
  footer: {
    alignItems: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
    justifyContent: "center",
    marginTop: spacing.xl
  },
  footerText: {
    color: colors.muted,
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 16
  },
  linkText: {
    color: colors.primary,
    fontFamily: fonts.label,
    fontSize: 12,
    fontWeight: "500",
    lineHeight: 16
  }
});
