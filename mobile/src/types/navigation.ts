import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import type {
  CompositeScreenProps,
  NavigatorScreenParams
} from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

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
  AddExpense: undefined;
  AddIncome: undefined;
};

export type MainTabScreenProps<TRoute extends keyof MainTabParamList> =
  CompositeScreenProps<
    BottomTabScreenProps<MainTabParamList, TRoute>,
    NativeStackScreenProps<RootStackParamList>
  >;
