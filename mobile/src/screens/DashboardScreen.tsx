import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { PlaceholderActions } from "../components/PlaceholderActions";
import { routes } from "../navigation/routes";
import type { RootStackParamList } from "../types/navigation";
import { PlaceholderScreen } from "./PlaceholderScreen";

type DashboardScreenProps = NativeStackScreenProps<
  RootStackParamList,
  "Dashboard"
>;

export function DashboardScreen({ navigation }: DashboardScreenProps) {
  return (
    <PlaceholderScreen
      title="Dashboard"
      description="Aylik gelir, gider, kalan butce ve son islemler icin ozet ekran."
    >
      <PlaceholderActions
        actions={[
          {
            label: "Gider ekle",
            onPress: () => navigation.navigate(routes.addExpense)
          },
          {
            label: "Gelir ekle",
            onPress: () => navigation.navigate(routes.addIncome),
            variant: "secondary"
          },
          {
            label: "Butceyi gor",
            onPress: () => navigation.navigate(routes.budget),
            variant: "secondary"
          },
          {
            label: "Insights",
            onPress: () => navigation.navigate(routes.insights),
            variant: "secondary"
          },
          {
            label: "Profil",
            onPress: () => navigation.navigate(routes.profile),
            variant: "secondary"
          }
        ]}
      />
    </PlaceholderScreen>
  );
}
