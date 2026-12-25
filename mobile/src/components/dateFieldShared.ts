import { StyleSheet } from "react-native";
import { colors, fonts, spacing } from "../constants/theme";
import type { ISODateString } from "../types/api";

export type DateFieldProps = {
  disabled?: boolean;
  onChange: (value: ISODateString) => void;
  value: ISODateString;
};

export const dateFieldStyles = StyleSheet.create({
  field: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    elevation: 1,
    flexDirection: "row",
    gap: spacing.sm,
    minHeight: 50,
    paddingHorizontal: 12,
    shadowColor: colors.text,
    shadowOffset: { height: 2, width: 0 },
    shadowOpacity: 0.04,
    shadowRadius: 5
  },
  fieldPressed: {
    opacity: 0.76
  },
  value: {
    color: colors.text,
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 20
  }
});
