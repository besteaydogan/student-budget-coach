import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { strings } from "../constants/strings";
import { colors, fonts, spacing } from "../constants/theme";
import type { MonthlyTrendItem } from "../types/api";
import { formatMonth, formatShortMonth } from "../utils/date";
import { formatCurrency } from "../utils/money";

// Checked for contrast and color blindness as a pair on a white card.
const INCOME_COLOR = colors.primary;
const EXPENSE_COLOR = "#d97706";
const PLOT_HEIGHT = 120;

/** Income and expense per month; tapping a month shows its exact amounts. */
export function MonthlyTrendChart({ items }: { items: MonthlyTrendItem[] }) {
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null);
  const selected =
    items.find((item) => item.month === selectedMonth) ?? items[items.length - 1];
  const highest = Math.max(
    ...items.flatMap((item) => [item.total_income, item.total_expense]),
    1
  );

  if (!selected) {
    return null;
  }

  return (
    <View style={styles.chart}>
      <View accessibilityLiveRegion="polite" style={styles.readout}>
        <Text style={styles.readoutMonth}>{formatMonth(selected.month)}</Text>
        <View style={styles.readoutRow}>
          <Amount
            color={INCOME_COLOR}
            label={strings.common.income}
            value={formatCurrency(selected.total_income)}
          />
          <Amount
            color={EXPENSE_COLOR}
            label={strings.common.expenses}
            value={formatCurrency(selected.total_expense)}
          />
          <Amount label={strings.chart.net} value={formatCurrency(selected.net_balance)} />
        </View>
      </View>

      <View style={styles.columns}>
        {items.map((item) => {
          const isSelected = item.month === selected.month;

          return (
            <Pressable
              accessibilityLabel={strings.chart.monthLabel(
                formatMonth(item.month),
                formatCurrency(item.total_income),
                formatCurrency(item.total_expense)
              )}
              accessibilityRole="button"
              aria-selected={isSelected}
              key={item.month}
              onPress={() => setSelectedMonth(item.month)}
              style={[styles.column, isSelected && styles.columnSelected]}
            >
              <View style={styles.bars}>
                <Bar
                  color={INCOME_COLOR}
                  share={item.total_income / highest}
                />
                <Bar
                  color={EXPENSE_COLOR}
                  share={item.total_expense / highest}
                />
              </View>
              <Text
                numberOfLines={1}
                style={[styles.monthLabel, isSelected && styles.monthLabelSelected]}
              >
                {formatShortMonth(item.month)}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function Bar({ color, share }: { color: string; share: number }) {
  // A tiny amount still gets a visible mark; zero gets none.
  const height = share > 0 ? Math.max(share * PLOT_HEIGHT, 2) : 0;

  return <View style={[styles.bar, { backgroundColor: color, height }]} />;
}

function Amount({
  color,
  label,
  value
}: {
  color?: string;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.amount}>
      <View style={styles.legendRow}>
        {color ? (
          <View style={[styles.swatch, { backgroundColor: color }]} />
        ) : null}
        <Text style={styles.amountLabel}>{label}</Text>
      </View>
      <Text adjustsFontSizeToFit numberOfLines={1} style={styles.amountValue}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chart: {
    gap: spacing.md
  },
  readout: {
    gap: spacing.sm
  },
  readoutMonth: {
    color: colors.muted,
    fontFamily: fonts.bodyMedium,
    fontSize: 13,
    lineHeight: 18
  },
  readoutRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  },
  amount: {
    flexGrow: 1,
    gap: 2,
    maxWidth: "100%"
  },
  legendRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 6
  },
  swatch: {
    borderRadius: 2,
    height: 10,
    width: 10
  },
  amountLabel: {
    color: colors.muted,
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 16
  },
  amountValue: {
    color: colors.text,
    fontFamily: fonts.label,
    fontSize: 15,
    lineHeight: 20
  },
  columns: {
    flexDirection: "row"
  },
  column: {
    borderRadius: 8,
    flex: 1,
    gap: 6,
    minWidth: 0,
    paddingBottom: 6,
    paddingTop: spacing.sm
  },
  columnSelected: {
    backgroundColor: colors.surfaceLow
  },
  bars: {
    alignItems: "flex-end",
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    flexDirection: "row",
    gap: 2,
    height: PLOT_HEIGHT + 1,
    justifyContent: "center"
  },
  bar: {
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    width: 14
  },
  monthLabel: {
    color: colors.muted,
    fontFamily: fonts.body,
    fontSize: 11,
    lineHeight: 15,
    textAlign: "center"
  },
  monthLabelSelected: {
    color: colors.text,
    fontFamily: fonts.label
  }
});
