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
import { SocialButton } from "../components/SocialButton";
import { colors, fonts, spacing } from "../constants/theme";
import { routes } from "../navigation/routes";
import { loginWithEmail, loginWithGoogle } from "../services/authService";
import type { RootStackParamList } from "../types/navigation";

type LoginScreenProps = NativeStackScreenProps<RootStackParamList, "Login">;

type PendingLogin = "email" | "google" | null;

export function LoginScreen({ navigation }: LoginScreenProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [error, setError] = useState("");
  const [pendingLogin, setPendingLogin] = useState<PendingLogin>(null);

  async function runLogin(
    method: Exclude<PendingLogin, null>,
    login: () => Promise<unknown>,
    failureMessage: string
  ) {
    if (pendingLogin) {
      return;
    }

    setError("");
    setPendingLogin(method);

    try {
      await login();
      navigation.replace(routes.main);
    } catch {
      setError(failureMessage);
    } finally {
      setPendingLogin(null);
    }
  }

  function handleSubmit() {
    const nextEmail = email.trim();

    if (!nextEmail) {
      setError("Email is required.");
      return;
    }

    if (!password) {
      setError("Password is required.");
      return;
    }

    void runLogin(
      "email",
      () => loginWithEmail({ email: nextEmail, password }),
      "Could not sign in. Please try again."
    );
  }

  function handleGoogleSubmit() {
    void runLogin(
      "google",
      loginWithGoogle,
      "Google login failed. Please try again."
    );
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
              <Text style={styles.title}>Student Budget Coach</Text>
              <Text style={styles.subtitle}>Manage your money smarter.</Text>
            </View>

            <View style={styles.form}>
              <AuthTextInput
                autoCapitalize="none"
                autoComplete="email"
                autoCorrect={false}
                keyboardType="email-address"
                label="Email Address"
                onChangeText={setEmail}
                placeholder="you@university.edu"
                value={email}
              />
              <AuthTextInput
                autoCapitalize="none"
                autoComplete="current-password"
                label="Password"
                onChangeText={setPassword}
                onSubmitEditing={handleSubmit}
                placeholder="••••••••"
                returnKeyType="go"
                secureTextEntry={!isPasswordVisible}
                trailing={
                  <Pressable
                    accessibilityLabel={
                      isPasswordVisible ? "Hide password" : "Show password"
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

              {error ? (
                <Text accessibilityRole="alert" style={styles.errorText}>
                  {error}
                </Text>
              ) : null}

              <PrimaryButton
                disabled={pendingLogin !== null}
                label="Sign In"
                loading={pendingLogin === "email"}
                loadingLabel="Signing in..."
                onPress={handleSubmit}
              />
            </View>

            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>or continue with</Text>
              <View style={styles.dividerLine} />
            </View>

            <SocialButton
              label="Google"
              loading={pendingLogin === "google"}
              onPress={handleGoogleSubmit}
            />

            <View style={styles.footer}>
              <Text style={styles.footerText}>Don't have an account?</Text>
              <Pressable
                accessibilityRole="button"
                hitSlop={8}
                onPress={() => navigation.navigate(routes.register)}
              >
                <Text style={styles.linkText}>Sign up</Text>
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
  dividerRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.md,
    paddingVertical: spacing.lg
  },
  dividerLine: {
    backgroundColor: colors.border,
    flex: 1,
    height: 1
  },
  dividerText: {
    color: colors.muted,
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 16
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
