import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { BottomTabBar } from "../components/BottomTabBar";
import { strings } from "../constants/strings";
import { colors } from "../constants/theme";
import {
  AddScreen,
  BudgetScreen,
  DashboardScreen,
  InsightsScreen,
  ProfileScreen
} from "../screens";
import type { MainTabParamList } from "../types/navigation";
import { routes } from "./routes";

const Tab = createBottomTabNavigator<MainTabParamList>();

export function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.background }
      }}
      tabBar={(props) => <BottomTabBar {...props} />}
    >
      <Tab.Screen
        component={DashboardScreen}
        name={routes.dashboard}
        options={{ title: strings.tabs.dashboard }}
      />
      <Tab.Screen
        component={AddScreen}
        name={routes.add}
        options={{ title: strings.tabs.add }}
      />
      <Tab.Screen
        component={BudgetScreen}
        name={routes.budget}
        options={{ title: strings.tabs.budget }}
      />
      <Tab.Screen
        component={InsightsScreen}
        name={routes.insights}
        options={{ title: strings.tabs.insights }}
      />
      <Tab.Screen
        component={ProfileScreen}
        name={routes.profile}
        options={{
          headerShadowVisible: false,
          headerShown: true,
          headerTintColor: "#102019",
          headerTitleStyle: { fontWeight: "700" },
          title: strings.tabs.profile
        }}
      />
    </Tab.Navigator>
  );
}
