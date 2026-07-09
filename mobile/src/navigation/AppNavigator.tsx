import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import {
  AddExpenseScreen,
  AddScreen,
  AddIncomeScreen,
  BudgetScreen,
  DashboardScreen,
  InsightsScreen,
  LoginScreen,
  ProfileScreen,
  RegisterScreen
} from "../screens";
import type { RootStackParamList } from "../types/navigation";
import { routes } from "./routes";

const Stack = createNativeStackNavigator<RootStackParamList>();

export function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName={routes.login}
        screenOptions={{
          contentStyle: { backgroundColor: "#f7fbf7" },
          headerShadowVisible: false,
          headerTintColor: "#102019",
          headerTitleStyle: {
            fontWeight: "700"
          }
        }}
      >
        <Stack.Screen
          component={LoginScreen}
          name={routes.login}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          component={RegisterScreen}
          name={routes.register}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          component={DashboardScreen}
          name={routes.dashboard}
          options={{ title: "Dashboard" }}
        />
        <Stack.Screen
          component={AddScreen}
          name={routes.add}
          options={{ title: "Add" }}
        />
        <Stack.Screen
          component={AddExpenseScreen}
          name={routes.addExpense}
          options={{ title: "Add Expense" }}
        />
        <Stack.Screen
          component={AddIncomeScreen}
          name={routes.addIncome}
          options={{ title: "Add Income" }}
        />
        <Stack.Screen
          component={BudgetScreen}
          name={routes.budget}
          options={{ title: "Budget" }}
        />
        <Stack.Screen
          component={InsightsScreen}
          name={routes.insights}
          options={{ title: "Insights" }}
        />
        <Stack.Screen
          component={ProfileScreen}
          name={routes.profile}
          options={{ title: "Profile" }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
