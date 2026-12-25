import { Alert, Platform } from "react-native";
import { strings } from "../constants/strings";

/** Asks before an action that cannot be undone. */
export function confirmDestructive({
  confirmLabel,
  message,
  onConfirm,
  title
}: {
  confirmLabel: string;
  message: string;
  onConfirm: () => void;
  title: string;
}): void {
  if (Platform.OS === "web") {
    // Alert.alert does nothing on the web.
    if (window.confirm(`${title}\n\n${message}`)) {
      onConfirm();
    }

    return;
  }

  Alert.alert(title, message, [
    { style: "cancel", text: strings.common.cancel },
    { onPress: onConfirm, style: "destructive", text: confirmLabel }
  ]);
}
