import { MaterialIcons } from "@expo/vector-icons";
import DateTimePicker, {
  type DateTimePickerEvent
} from "@react-native-community/datetimepicker";
import { useState } from "react";
import { Keyboard, Platform, Pressable, Text, View } from "react-native";
import { strings } from "../constants/strings";
import { colors } from "../constants/theme";
import { formatDate, getLocalDate, parseLocalDate } from "../utils/date";
import { dateFieldStyles as styles, type DateFieldProps } from "./dateFieldShared";

/** Android opens the system dialog; iOS shows the calendar under the field. */
export function DateField({ disabled, onChange, value }: DateFieldProps) {
  const [isOpen, setIsOpen] = useState(false);

  function handleChange(event: DateTimePickerEvent, selected?: Date) {
    if (Platform.OS === "android") {
      setIsOpen(false);
    }

    if (event.type === "set" && selected) {
      onChange(getLocalDate(selected));
    }
  }

  return (
    <View>
      <Pressable
        accessibilityLabel={strings.form.dateValue(formatDate(value))}
        accessibilityRole="button"
        accessibilityState={{ disabled, expanded: isOpen }}
        disabled={disabled}
        onPress={() => {
          Keyboard.dismiss();
          setIsOpen((current) => !current);
        }}
        style={({ pressed }) => [styles.field, pressed && styles.fieldPressed]}
      >
        <MaterialIcons color={colors.muted} name="calendar-today" size={20} />
        <Text style={styles.value}>{formatDate(value)}</Text>
      </Pressable>
      {isOpen && !disabled ? (
        <DateTimePicker
          accentColor={colors.primary}
          locale="tr-TR"
          display={Platform.OS === "ios" ? "inline" : "default"}
          mode="date"
          onChange={handleChange}
          themeVariant="light"
          value={parseLocalDate(value)}
        />
      ) : null}
    </View>
  );
}
