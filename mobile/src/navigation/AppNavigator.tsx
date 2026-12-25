import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { colors } from "../constants/theme";
import {
  AddExpenseScreen,
  AddIncomeScreen,
  LoginScreen,
  RegisterScreen
} from "../screens";
import type { RootStackParamList } from "../types/navigation";
import { MainTabs } from "./MainTabs";
import { routes } from "./routes";

const Stack = createNativeStackNavigator<RootStackParamList>();

export function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName={routes.login}
        screenOptions={{
          contentStyle: { backgroundColor: colors.background },
          headerShown: false
        }}
      >
        <Stack.Screen component={LoginScreen} name={routes.login} />
        <Stack.Screen component={RegisterScreen} name={routes.register} />
        <Stack.Screen component={MainTabs} name={routes.main} />
        <Stack.Screen component={AddExpenseScreen} name={routes.addExpense} />
        <Stack.Screen component={AddIncomeScreen} name={routes.addIncome} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
