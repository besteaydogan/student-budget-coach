import { MaterialIcons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fonts } from "../constants/theme";
import type { RecentTransaction } from "../types/api";
import { formatDate } from "../utils/date";
import { formatCurrency } from "../utils/money";
import { getTransactionOption } from "../utils/transactions";

export function TransactionRow({
  onPress,
  transaction
}: {
  onPress: () => void;
  transaction: RecentTransaction;
}) {
  const isIncome = transaction.type === "income";
  const { icon, label } = getTransactionOption(transaction);
  const date = formatDate(transaction.transaction_date);

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
    >
      <View style={[styles.icon, isIncome && styles.iconIncome]}>
        <MaterialIcons
          color={isIncome ? colors.surface : colors.primary}
          name={icon}
          size={21}
        />
      </View>
      <View style={styles.textWrap}>
        <Text numberOfLines={1} style={styles.title}>
          {transaction.note || label}
        </Text>
        <Text numberOfLines={1} style={styles.meta}>
          {transaction.note ? `${label} · ${date}` : date}
        </Text>
      </View>
      <Text
        adjustsFontSizeToFit
        numberOfLines={1}
        style={[styles.amount, isIncome && styles.amountIncome]}
      >
        {isIncome ? "+" : ""}
        {formatCurrency(isIncome ? transaction.amount : -transaction.amount)}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: "#e2e8f0",
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    gap: 12,
    minHeight: 68,
    padding: 12
  },
  rowPressed: {
    opacity: 0.76
  },
  icon: {
    alignItems: "center",
    backgroundColor: colors.primaryMuted,
    borderRadius: 999,
    height: 42,
    justifyContent: "center",
    width: 42
  },
  iconIncome: {
    backgroundColor: colors.primary
  },
  textWrap: {
    flex: 1,
    minWidth: 0
  },
  title: {
    color: colors.text,
    fontFamily: fonts.label,
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 20
  },
  meta: {
    color: colors.muted,
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 16,
    marginTop: 2
  },
  amount: {
    color: colors.text,
    flexShrink: 0,
    fontFamily: fonts.label,
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 20,
    maxWidth: 140,
    textAlign: "right"
  },
  amountIncome: {
    color: colors.primary
  }
});
