import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { View } from "react-native";
import { LoadingState } from "../components/StateViews";
import { strings } from "../constants/strings";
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
            <Stack.Screen
              component={MainTabs}
              name={routes.main}
              options={{ title: strings.brand }}
            />
            <Stack.Screen
              component={AddExpenseScreen}
              name={routes.addExpense}
              options={{ title: strings.common.addExpense }}
            />
            <Stack.Screen
              component={AddIncomeScreen}
              name={routes.addIncome}
              options={{ title: strings.common.addIncome }}
            />
            <Stack.Screen
              component={TransactionsScreen}
              name={routes.transactions}
              options={{ title: strings.transactions.title }}
            />
          </>
        ) : (
          <>
            <Stack.Screen
              component={LoginScreen}
              name={routes.login}
              options={{ title: strings.login.title }}
            />
            <Stack.Screen
              component={RegisterScreen}
              name={routes.register}
              options={{ title: strings.login.signUp }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
