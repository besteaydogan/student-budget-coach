import { MaterialIcons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { getExpenseCategory } from "../constants/expenseCategories";
import { strings } from "../constants/strings";
import { colors, fonts, spacing } from "../constants/theme";
import type { SpendingByCategoryItem } from "../types/api";
import { formatCurrency, formatPercent } from "../utils/money";

/** Each card shows the category's share of all spending in the month. */
export function CategorySpendingGrid({
  categories
}: {
  categories: SpendingByCategoryItem[];
}) {
  return (
    <View style={styles.grid}>
      {categories.map((item) => (
        <CategorySpendingCard item={item} key={item.category} />
      ))}
    </View>
  );
}

function CategorySpendingCard({ item }: { item: SpendingByCategoryItem }) {
  const { color, icon, label, surfaceColor } = getExpenseCategory(item.category);
  const share = Math.round(item.percent_of_total);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={[styles.iconWrap, { backgroundColor: surfaceColor }]}>
          <MaterialIcons color={color} name={icon} size={20} />
        </View>
        <Text 
          accessibilityLabel={strings.chart.shareLabel(formatPercent(share))}
          style={styles.percent}
        >
          {formatPercent(share)}
        </Text>
      </View>
      <Text numberOfLines={1} style={styles.name}>
        {label}
      </Text>
      <Text adjustsFontSizeToFit numberOfLines={1} style={styles.amount}>
        {formatCurrency(item.total_amount)}
      </Text>
      <View style={styles.track}>
        <View
          style={[
            styles.fill,
            { backgroundColor: color, width: `${Math.min(share, 100)}%` }
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  },
  card: {
    backgroundColor: colors.surface,
    borderColor: "#e2e8f0",
    borderRadius: 8,
    borderWidth: 1,
    flexBasis: "48%",
    flexGrow: 1,
    gap: spacing.sm,
    minWidth: 136,
    padding: spacing.md
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between"
  },
  iconWrap: {
    alignItems: "center",
    borderRadius: 999,
    height: 36,
    justifyContent: "center",
    width: 36
  },
  percent: {
    color: colors.muted,
    fontFamily: fonts.label,
    fontSize: 12,
    fontWeight: "700",
    lineHeight: 16
  },
  name: {
    color: colors.text,
    fontFamily: fonts.label,
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 20
  },
  amount: {
    color: colors.muted,
    fontFamily: fonts.bodyMedium,
    fontSize: 13,
    lineHeight: 18
  },
  track: {
    backgroundColor: colors.surfaceLow,
    borderRadius: 999,
    height: 6,
    overflow: "hidden"
  },
  fill: {
    borderRadius: 999,
    height: "100%"
  }
});
