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
import { loginWithGoogle, registerWithEmail } from "../services/authService";
import type { RootStackParamList } from "../types/navigation";

type RegisterScreenProps = NativeStackScreenProps<
  RootStackParamList,
  "Register"
>;

export function RegisterScreen({ navigation }: RegisterScreenProps) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  async function handleSubmit() {
    const nextEmail = email.trim();
    const nextFullName = fullName.trim();

    if (!nextEmail) {
      setError("Email is required.");
      return;
    }

    if (!password) {
      setError("Password is required.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setError("");
    setIsLoading(true);

    try {
      await registerWithEmail({
        email: nextEmail,
        fullName: nextFullName,
        password
      });
      navigation.replace(routes.dashboard);
    } catch {
      setError("Account could not be created. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleGoogleSubmit() {
    setError("");
    setIsGoogleLoading(true);

    try {
      await loginWithGoogle();
      navigation.replace(routes.dashboard);
    } catch {
      setError("Google login failed. Please try again.");
    } finally {
      setIsGoogleLoading(false);
    }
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
            <View style={styles.brandMark}>
              <MaterialIcons color={colors.primary} name="school" size={30} />
            </View>
            <View style={styles.header}>
              <Text style={styles.eyebrow}>Student Budget Coach</Text>
              <Text style={styles.title}>Create your account</Text>
              <Text style={styles.subtitle}>
                Start with a simple student budget setup.
              </Text>
            </View>

            <View style={styles.form}>
              <AuthTextInput
                autoComplete="name"
                label="Full name"
                onChangeText={setFullName}
                placeholder="Alex Student"
                value={fullName}
              />
              <AuthTextInput
                autoCapitalize="none"
                autoComplete="email"
                keyboardType="email-address"
                label="Email"
                onChangeText={setEmail}
                placeholder="you@university.edu"
                value={email}
              />
              <AuthTextInput
                autoComplete="new-password"
                label="Password"
                onChangeText={setPassword}
                placeholder="Create a password"
                secureTextEntry
                value={password}
              />
              <AuthTextInput
                autoComplete="new-password"
                label="Confirm password"
                onChangeText={setConfirmPassword}
                placeholder="Repeat your password"
                secureTextEntry
                value={confirmPassword}
              />

              {error ? <Text style={styles.errorText}>{error}</Text> : null}

              <PrimaryButton
                label="Create account"
                loading={isLoading}
                loadingLabel="Creating account..."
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
              loading={isGoogleLoading}
              onPress={handleGoogleSubmit}
            />

            <View style={styles.footer}>
              <Text style={styles.footerText}>Already have an account?</Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => navigation.navigate(routes.login)}
              >
                <Text style={styles.linkText}>Login</Text>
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
  brandMark: {
    alignItems: "center",
    alignSelf: "center",
    backgroundColor: colors.primaryMuted,
    borderRadius: 28,
    height: 56,
    justifyContent: "center",
    marginBottom: spacing.md,
    width: 56
  },
  header: {
    gap: spacing.sm
  },
  eyebrow: {
    color: colors.primary,
    fontFamily: fonts.label,
    fontSize: 13,
    fontWeight: "600",
    textAlign: "center"
  },
  title: {
    color: colors.text,
    fontFamily: fonts.headlineStrong,
    fontSize: 29,
    fontWeight: "800",
    textAlign: "center"
  },
  subtitle: {
    color: colors.muted,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 21,
    textAlign: "center"
  },
  form: {
    gap: spacing.md,
    marginTop: spacing.lg
  },
  errorText: {
    backgroundColor: colors.dangerSurface,
    borderColor: colors.danger,
    borderRadius: 8,
    borderWidth: 1,
    color: colors.danger,
    fontFamily: fonts.bodyMedium,
    fontSize: 14,
    padding: spacing.sm
  },
  dividerRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.md,
    marginTop: spacing.lg
  },
  dividerLine: {
    backgroundColor: colors.border,
    flex: 1,
    height: 1
  },
  dividerText: {
    color: colors.muted,
    fontFamily: fonts.body,
    fontSize: 12
  },
  footer: {
    alignItems: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
    justifyContent: "center",
    marginTop: spacing.lg
  },
  footerText: {
    color: colors.muted,
    fontFamily: fonts.body,
    fontSize: 14
  },
  linkText: {
    color: colors.primary,
    fontFamily: fonts.label,
    fontSize: 14,
    fontWeight: "600"
  }
});
