import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { View } from "react-native";
import { LoadingState } from "../components/StateViews";
import { colors } from "../constants/theme";
import { useAuthSession } from "../hooks/useAuthSession";
import {
  AddExpenseScreen,
  AddIncomeScreen,
  LoginScreen,
  RegisterScreen,
  TransactionsScreen
} from "../screens";
import type { RootStackParamList } from "../types/navigation";
import { MainTabs } from "./MainTabs";
import { routes } from "./routes";

const Stack = createNativeStackNavigator<RootStackParamList>();

export function AppNavigator() {
  const { status } = useAuthSession();

  if (status === "loading") {
    return (
      <View
        style={{
          backgroundColor: colors.background,
          flex: 1,
          justifyContent: "center"
        }}
      >
        <LoadingState />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          contentStyle: { backgroundColor: colors.background },
          headerShown: false
        }}
      >
        {status === "signedIn" ? (
          <>
            <Stack.Screen component={MainTabs} name={routes.main} />
            <Stack.Screen component={AddExpenseScreen} name={routes.addExpense} />
            <Stack.Screen component={AddIncomeScreen} name={routes.addIncome} />
            <Stack.Screen
              component={TransactionsScreen}
              name={routes.transactions}
            />
          </>
        ) : (
          <>
            <Stack.Screen component={LoginScreen} name={routes.login} />
            <Stack.Screen component={RegisterScreen} name={routes.register} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
