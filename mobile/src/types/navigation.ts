import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import type {
  CompositeScreenProps,
  NavigatorScreenParams
} from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RecentTransaction } from "./api";

/** With a transaction the form edits it instead of adding a new one. */
type TransactionFormParams = { transaction: RecentTransaction } | undefined;

export type MainTabParamList = {
  Dashboard: undefined;
  Add: undefined;
  Budget: undefined;
  Insights: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  Main: NavigatorScreenParams<MainTabParamList> | undefined;
  AddExpense: TransactionFormParams;
  AddIncome: TransactionFormParams;
  Transactions: undefined;
};

export type MainTabScreenProps<TRoute extends keyof MainTabParamList> =
  CompositeScreenProps<
    BottomTabScreenProps<MainTabParamList, TRoute>,
    NativeStackScreenProps<RootStackParamList>
  >;
