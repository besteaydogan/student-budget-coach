import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { createElement, useEffect } from "react";
import { Platform, StyleSheet, View } from "react-native";
import { WebView } from "react-native-webview";
import type { WebViewMessageEvent } from "react-native-webview";
import { routes } from "../navigation/routes";
import { loginWithEmail, loginWithGoogle } from "../services/authService";
import type { RootStackParamList } from "../types/navigation";

type LoginScreenProps = NativeStackScreenProps<RootStackParamList, "Login">;

type LoginMessage =
  | {
      type: "signIn";
      email: string;
      password: string;
    }
  | {
      type: "google";
    }
  | {
      type: "register";
    };

const loginHtml = String.raw`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta content="width=device-width, initial-scale=1.0" name="viewport" />
<title>Login - Student Budget Coach</title>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
<link href="https://fonts.googleapis.com" rel="preconnect" />
<link crossorigin href="https://fonts.gstatic.com" rel="preconnect" />
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Manrope:wght@600;700&display=swap" rel="stylesheet" />
<style>
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; }
  body {
    min-height: max(884px, 100dvh);
    background: #f8f9ff;
    color: #0b1c30;
    -webkit-font-smoothing: antialiased;
    align-items: center;
    display: flex;
    font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    justify-content: center;
    padding: 1rem;
  }
  main {
    background: #ffffff;
    border-radius: 0.75rem;
    box-shadow: 0 4px 12px rgba(11, 28, 48, 0.1);
    max-width: 28rem;
    padding: 2rem;
    width: 100%;
  }
  .header {
    align-items: center;
    display: flex;
    flex-direction: column;
    margin-bottom: 2rem;
  }
  .brand-mark {
    align-items: center;
    background: #068651;
    border-radius: 9999px;
    display: flex;
    height: 4rem;
    justify-content: center;
    margin-bottom: 1rem;
    width: 4rem;
  }
  .material-symbols-outlined {
    font-family: "Material Symbols Outlined";
    font-size: 32px;
    font-style: normal;
    font-weight: normal;
    line-height: 1;
  }
  .brand-mark .material-symbols-outlined {
    color: #f6fff5;
    font-variation-settings: "FILL" 1;
  }
  h1 {
    color: #006a3f;
    font-family: Manrope, Inter, sans-serif;
    font-size: 32px;
    font-weight: 700;
    letter-spacing: -0.02em;
    line-height: 40px;
    margin: 0;
    text-align: center;
  }
  .subtitle {
    color: #3e4941;
    font-size: 14px;
    font-weight: 400;
    line-height: 20px;
    margin: 0.5rem 0 0;
    text-align: center;
  }
  form {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }
  .field {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }
  .label-row {
    align-items: center;
    display: flex;
    justify-content: space-between;
  }
  label, .forgot {
    color: #0b1c30;
    font-size: 12px;
    font-weight: 500;
    line-height: 16px;
  }
  .forgot {
    color: #006a3f;
    cursor: pointer;
    text-decoration: none;
  }
  .input-wrap {
    position: relative;
  }
  input[type="email"], input[type="password"], input[type="text"] {
    background: #eff4ff;
    border: 1px solid #bdcabe;
    border-radius: 0.5rem;
    color: #0b1c30;
    font-family: Inter, system-ui, sans-serif;
    font-size: 14px;
    font-weight: 400;
    line-height: 20px;
    min-height: 48px;
    outline: none;
    padding: 0.75rem 1rem;
    transition: border-color 150ms ease, box-shadow 150ms ease;
    width: 100%;
  }
  input::placeholder { color: rgba(62, 73, 65, 0.5); }
  input:focus {
    border-color: #006a3f;
    box-shadow: 0 0 0 1px #006a3f;
  }
  #password { padding-right: 3rem; }
  .visibility {
    align-items: center;
    background: transparent;
    border: 0;
    color: #3e4941;
    cursor: pointer;
    display: flex;
    height: 100%;
    justify-content: center;
    padding: 0;
    position: absolute;
    right: 0.75rem;
    top: 0;
    width: 1.5rem;
  }
  .visibility .material-symbols-outlined { font-size: 20px; }
  .remember {
    align-items: center;
    display: flex;
    gap: 0.5rem;
    margin-top: 0.5rem;
  }
  #remember {
    appearance: none;
    background: #eff4ff;
    border: 1px solid #bdcabe;
    border-radius: 0.25rem;
    height: 1rem;
    margin: 0;
    width: 1rem;
  }
  #remember:checked {
    background: #006a3f;
    border-color: #006a3f;
  }
  .remember label {
    color: #3e4941;
    font-size: 12px;
    font-weight: 400;
    line-height: 16px;
  }
  .error {
    background: #ffdad6;
    border: 1px solid #ba1a1a;
    border-radius: 0.5rem;
    color: #ba1a1a;
    display: none;
    font-size: 14px;
    line-height: 20px;
    padding: 0.5rem;
  }
  .primary {
    align-items: center;
    background: #006a3f;
    border: 0;
    border-radius: 0.5rem;
    color: #ffffff;
    cursor: pointer;
    display: flex;
    font-family: Inter, system-ui, sans-serif;
    font-size: 14px;
    font-weight: 600;
    justify-content: center;
    line-height: 20px;
    margin-top: 1rem;
    min-height: 48px;
    padding: 0.75rem 1rem;
    transition: opacity 150ms ease, transform 150ms ease;
    width: 100%;
  }
  .primary:active, .social:active { transform: scale(0.98); }
  .primary:disabled, .social:disabled { cursor: default; opacity: 0.65; }
  .divider {
    align-items: center;
    display: flex;
    padding: 1.5rem 0;
  }
  .divider-line {
    border-top: 1px solid #bdcabe;
    flex-grow: 1;
  }
  .divider span {
    color: #3e4941;
    flex-shrink: 0;
    font-size: 12px;
    line-height: 16px;
    margin: 0 1rem;
  }
  .social {
    align-items: center;
    background: transparent;
    border: 1px solid #bdcabe;
    border-radius: 0.5rem;
    color: #0b1c30;
    cursor: pointer;
    display: flex;
    font-family: Inter, system-ui, sans-serif;
    font-size: 14px;
    font-weight: 600;
    gap: 0.5rem;
    justify-content: center;
    line-height: 20px;
    min-height: 48px;
    padding: 0.75rem 1rem;
    transition: background 150ms ease, transform 150ms ease;
    width: 100%;
  }
  .social:hover { background: #eff4ff; }
  .google-icon { height: 20px; width: 20px; }
  .signup {
    color: #3e4941;
    font-size: 12px;
    line-height: 16px;
    margin: 2rem 0 0;
    text-align: center;
  }
  .signup button {
    background: none;
    border: 0;
    color: #006a3f;
    cursor: pointer;
    font-family: Inter, system-ui, sans-serif;
    font-size: 12px;
    font-weight: 500;
    line-height: 16px;
    padding: 0;
  }
</style>
</head>
<body>
<main>
  <div class="header">
    <div class="brand-mark">
      <span class="material-symbols-outlined">school</span>
    </div>
    <h1>Student Budget Coach</h1>
    <p class="subtitle">Manage your money smarter.</p>
  </div>

  <form>
    <div class="field">
      <label for="email">Email Address</label>
      <input id="email" placeholder="you@university.edu" type="email" />
    </div>

    <div class="field">
      <div class="label-row">
        <label for="password">Password</label>
        <a class="forgot" href="#">Forgot?</a>
      </div>
      <div class="input-wrap">
        <input id="password" placeholder="••••••••" type="password" />
        <button aria-label="Show password" class="visibility" id="togglePassword" type="button">
          <span class="material-symbols-outlined">visibility</span>
        </button>
      </div>
    </div>

    <div class="remember">
      <input id="remember" type="checkbox" />
      <label for="remember">Remember me on this device</label>
    </div>

    <div class="error" id="error"></div>

    <button class="primary" id="signIn" type="button">Sign In</button>
  </form>

  <div class="divider">
    <div class="divider-line"></div>
    <span>or continue with</span>
    <div class="divider-line"></div>
  </div>

  <button class="social" id="google" type="button">
    <svg class="google-icon" fill="none" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"></path>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"></path>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"></path>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"></path>
    </svg>
    <span>Google</span>
  </button>

  <p class="signup">
    Don't have an account?
    <button id="register" type="button">Sign up</button>
  </p>
</main>

<script>
  const email = document.getElementById("email");
  const password = document.getElementById("password");
  const error = document.getElementById("error");
  const signIn = document.getElementById("signIn");
  const google = document.getElementById("google");
  const register = document.getElementById("register");
  const togglePassword = document.getElementById("togglePassword");

  function send(message) {
    const payload = JSON.stringify(message);
    if (window.ReactNativeWebView) {
      window.ReactNativeWebView.postMessage(payload);
      return;
    }
    window.parent.postMessage(payload, "*");
  }

  function showError(message) {
    error.textContent = message;
    error.style.display = "block";
  }

  function clearError() {
    error.textContent = "";
    error.style.display = "none";
  }

  togglePassword.addEventListener("click", () => {
    const isPassword = password.type === "password";
    password.type = isPassword ? "text" : "password";
    togglePassword.querySelector(".material-symbols-outlined").textContent = isPassword ? "visibility_off" : "visibility";
  });

  signIn.addEventListener("click", () => {
    const nextEmail = email.value.trim();
    if (!nextEmail) {
      showError("Email is required.");
      return;
    }
    if (!password.value) {
      showError("Password is required.");
      return;
    }
    clearError();
    signIn.disabled = true;
    signIn.textContent = "Signing in...";
    send({ type: "signIn", email: nextEmail, password: password.value });
  });

  google.addEventListener("click", () => {
    clearError();
    google.disabled = true;
    google.querySelector("span").textContent = "Connecting...";
    send({ type: "google" });
  });

  register.addEventListener("click", () => {
    send({ type: "register" });
  });
</script>
</body>
</html>`;

export function LoginScreen({ navigation }: LoginScreenProps) {
  async function handleMessage(message: LoginMessage) {
    if (message.type === "register") {
      navigation.navigate(routes.register);
      return;
    }

    if (message.type === "google") {
      await loginWithGoogle();
      navigation.replace(routes.dashboard);
      return;
    }

    await loginWithEmail({
      email: message.email,
      password: message.password
    });
    navigation.replace(routes.dashboard);
  }

  function handleNativeMessage(event: WebViewMessageEvent) {
    void handleMessage(JSON.parse(event.nativeEvent.data) as LoginMessage);
  }

  useEffect(() => {
    if (Platform.OS !== "web") {
      return undefined;
    }

    const handleWebMessage = (event: MessageEvent) => {
      if (typeof event.data !== "string") {
        return;
      }

      try {
        void handleMessage(JSON.parse(event.data) as LoginMessage);
      } catch {
        // Ignore unrelated messages from browser extensions or tooling.
      }
    };

    window.addEventListener("message", handleWebMessage);
    return () => window.removeEventListener("message", handleWebMessage);
  });

  if (Platform.OS === "web") {
    return (
      <View style={styles.webContainer}>
        {createElement("iframe", {
          srcDoc: loginHtml,
          style: styles.webFrame,
          title: "Student Budget Coach Login"
        })}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <WebView
        javaScriptEnabled
        onMessage={handleNativeMessage}
        originWhitelist={["*"]}
        setSupportMultipleWindows={false}
        source={{ html: loginHtml }}
        style={styles.webView}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  webView: {
    backgroundColor: "#f8f9ff",
    flex: 1
  },
  webContainer: {
    backgroundColor: "#f8f9ff",
    flex: 1
  },
  webFrame: {
    borderWidth: 0,
    height: "100%",
    width: "100%"
  }
});
