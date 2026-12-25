import { MaterialIcons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useState } from "react";
import {
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MonthSwitcher } from "../components/MonthSwitcher";
import { EmptyState, ErrorState, LoadingState } from "../components/StateViews";
import { TopAppBar } from "../components/TopAppBar";
import { TransactionRow } from "../components/TransactionRow";
import { expenseCategories } from "../constants/expenseCategories";
import { strings } from "../constants/strings";
import { colors, fonts, spacing } from "../constants/theme";
import { usePullToRefresh } from "../hooks/usePullToRefresh";
import { useTransactions } from "../hooks/useTransactions";
import { routes } from "../navigation/routes";
import type { RecentTransaction } from "../types/api";
import type { RootStackParamList } from "../types/navigation";
import { getLocalMonth } from "../utils/date";
import { formatCurrency } from "../utils/money";
import { filterTransactions, type TransactionFilter } from "../utils/transactions";

type TransactionsScreenProps = NativeStackScreenProps<
  RootStackParamList,
  "Transactions"
>;

const filters: { label: string; value: TransactionFilter }[] = [
  { label: strings.transactions.all, value: "all" },
  { label: strings.common.income, value: "income" },
  ...expenseCategories
];

export function TransactionsScreen({ navigation }: TransactionsScreenProps) {
  const [month, setMonth] = useState(() => getLocalMonth());
  const [filter, setFilter] = useState<TransactionFilter>("all");
  const { error, refetch, transactions } = useTransactions(month);
  const pull = usePullToRefresh(refetch);
  const visible = filterTransactions(transactions ?? [], filter);

  function openTransaction(transaction: RecentTransaction) {
    navigation.navigate(
      transaction.type === "income" ? routes.addIncome : routes.addExpense,
      { transaction }
    );
  }

  function renderEmpty() {
    if (transactions) {
      return filter === "all" ? (
        <EmptyState
          action={{
            label: strings.common.addExpense,
            onPress: () => navigation.navigate(routes.addExpense)
          }}
          icon="receipt-long"
          message={strings.transactions.emptyMessage}
          title={strings.transactions.emptyTitle}
        />
      ) : (
        <EmptyState
          action={{ label: strings.transactions.showAll, onPress: () => setFilter("all") }}
          icon="filter-list"
          message={strings.transactions.noMatchMessage}
          title={strings.transactions.noMatchTitle}
        />
      );
    }

    return error ? (
      <ErrorState message={error.message} onRetry={() => void refetch()} />
    ) : (
      <LoadingState />
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <TopAppBar />
      <FlatList
        contentContainerStyle={styles.list}
        data={visible}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={renderEmpty()}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <Pressable
                accessibilityLabel={strings.common.back}
                accessibilityRole="button"
                onPress={() =>
                  navigation.canGoBack()
                    ? navigation.goBack()
                    : navigation.navigate(routes.main, { screen: routes.dashboard })
                }
                style={({ pressed }) => [
                  styles.backButton,
                  pressed && styles.pressed
                ]}
              >
                <MaterialIcons color={colors.primary} name="arrow-back" size={24} />
              </Pressable>
              <Text style={styles.title}>{strings.transactions.title}</Text>
            </View>

            <MonthSwitcher month={month} onChange={setMonth} />

            <ScrollView
              contentContainerStyle={styles.filters}
              horizontal
              showsHorizontalScrollIndicator={false}
            >
              {filters.map(({ label, value }) => (
                <FilterChip
                  key={value}
                  label={label}
                  onPress={() => setFilter(value)}
                  selected={filter === value}
                />
              ))}
            </ScrollView>

            {visible.length > 0 ? <Totals transactions={visible} /> : null}
          </View>
        }
        refreshControl={
          <RefreshControl
            onRefresh={pull.onRefresh}
            refreshing={pull.refreshing}
            tintColor={colors.primary}
          />
        }
        renderItem={({ item }) => (
          <TransactionRow
            onPress={() => openTransaction(item)}
            transaction={item}
          />
        )}
      />
    </SafeAreaView>
  );
}

function Totals({ transactions }: { transactions: RecentTransaction[] }) {
  const total = (type: RecentTransaction["type"]) =>
    transactions
      .filter((item) => item.type === type)
      .reduce((sum, item) => sum + item.amount, 0);

  return (
    <View style={styles.totals}>
      <Text style={styles.totalText}>
        {strings.transactions.incomeTotal(formatCurrency(total("income")))}
      </Text>
      <Text style={styles.totalText}>
        {strings.transactions.expenseTotal(formatCurrency(total("expense")))}
      </Text>
    </View>
  );
}

function FilterChip({
  label,
  onPress,
  selected
}: {
  label: string;
  onPress: () => void;
  selected: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      aria-selected={selected}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        selected && styles.chipSelected,
        pressed && styles.pressed
      ]}
    >
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.background,
    flex: 1
  },
  list: {
    alignSelf: "center",
    gap: spacing.sm,
    maxWidth: 480,
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.md,
    paddingTop: 20,
    width: "100%"
  },
  header: {
    gap: spacing.md,
    marginBottom: spacing.sm
  },
  titleRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.sm
  },
  backButton: {
    alignItems: "center",
    height: 44,
    justifyContent: "center",
    marginLeft: -10,
    width: 44
  },
  title: {
    color: colors.text,
    fontFamily: fonts.headline,
    fontSize: 28,
    fontWeight: "700",
    lineHeight: 36
  },
  filters: {
    gap: spacing.sm
  },
  chip: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 999,
    borderWidth: 1,
    justifyContent: "center",
    minHeight: 40,
    paddingHorizontal: spacing.md
  },
  chipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary
  },
  chipText: {
    color: colors.text,
    fontFamily: fonts.bodyMedium,
    fontSize: 13,
    lineHeight: 18
  },
  chipTextSelected: {
    color: colors.surface
  },
  pressed: {
    opacity: 0.7
  },
  totals: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    justifyContent: "space-between"
  },
  totalText: {
    color: colors.muted,
    fontFamily: fonts.bodyMedium,
    fontSize: 13,
    lineHeight: 18
  }
});
