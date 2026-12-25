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
import { routes } from "../navigation/routes";
import { getAuthErrorMessage, registerWithEmail } from "../services/authService";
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
  const [notice, setNotice] = useState("");

  async function handleSubmit() {
    const nextEmail = email.trim();
    const nextFullName = fullName.trim();

    if (!nextFullName) {
      setError(strings.register.fullNameRequired);
      return;
    }

    if (!nextEmail) {
      setError(strings.login.emailRequired);
      return;
    }

    if (!password) {
      setError(strings.login.passwordRequired);
      return;
    }

    if (password !== confirmPassword) {
      setError(strings.register.passwordMismatch);
      return;
    }

    setError("");
    setNotice("");
    setIsLoading(true);

    try {
      const { needsEmailConfirmation } = await registerWithEmail({
        email: nextEmail,
        fullName: nextFullName,
        password
      });

      if (needsEmailConfirmation) {
        setNotice(strings.register.checkEmail);
      }
    } catch (reason) {
      setError(getAuthErrorMessage(reason));
    } finally {
      setIsLoading(false);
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
              <Text style={styles.eyebrow}>{strings.appName}</Text>
              <Text style={styles.title}>{strings.register.title}</Text>
              <Text style={styles.subtitle}>
                {strings.register.subtitle}
              </Text>
            </View>

            <View style={styles.form}>
              <AuthTextInput
                autoComplete="name"
                label={strings.register.fullNameLabel}
                onChangeText={setFullName}
                placeholder={strings.register.fullNamePlaceholder}
                value={fullName}
              />
              <AuthTextInput
                autoCapitalize="none"
                autoComplete="email"
                keyboardType="email-address"
                label={strings.login.emailLabel}
                onChangeText={setEmail}
                placeholder={strings.login.emailPlaceholder}
                value={email}
              />
              <AuthTextInput
                autoComplete="new-password"
                label={strings.login.passwordLabel}
                onChangeText={setPassword}
                placeholder={strings.register.passwordPlaceholder}
                secureTextEntry
                value={password}
              />
              <AuthTextInput
                autoComplete="new-password"
                label={strings.register.confirmLabel}
                onChangeText={setConfirmPassword}
                placeholder={strings.register.confirmPlaceholder}
                secureTextEntry
                value={confirmPassword}
              />

              {notice ? <Text style={styles.noticeText}>{notice}</Text> : null}
              {error ? <Text style={styles.errorText}>{error}</Text> : null}

              <PrimaryButton
                label={strings.register.create}
                loading={isLoading}
                loadingLabel={strings.register.creating}
                onPress={handleSubmit}
              />
            </View>

            <View style={styles.footer}>
              <Text style={styles.footerText}>{strings.register.haveAccount}</Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => navigation.navigate(routes.login)}
              >
                <Text style={styles.linkText}>{strings.register.signIn}</Text>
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
