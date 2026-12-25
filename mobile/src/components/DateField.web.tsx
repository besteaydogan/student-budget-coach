import { MaterialIcons } from "@expo/vector-icons";
import { createElement } from "react";
import { View } from "react-native";
import { strings } from "../constants/strings";
import { colors, fonts } from "../constants/theme";
import { dateFieldStyles as styles, type DateFieldProps } from "./dateFieldShared";

/** The native picker has no web version, so the browser's own one is used. */
export function DateField({ disabled, onChange, value }: DateFieldProps) {
  return (
    <View style={styles.field}>
      <MaterialIcons color={colors.muted} name="calendar-today" size={20} />
      {createElement("input", {
        "aria-label": strings.form.date,
        disabled,
        onChange: (event: { target: { value: string } }) => {
          // Clearing the browser field gives "", but a record needs a date.
          if (event.target.value) {
            onChange(event.target.value);
          }
        },
        style: {
          background: "transparent",
          border: 0,
          color: colors.text,
          flex: 1,
          fontFamily: fonts.body,
          fontSize: 14,
          minWidth: 0,
          padding: "12px 0"
        },
        type: "date",
        value
      })}
    </View>
  );
}
