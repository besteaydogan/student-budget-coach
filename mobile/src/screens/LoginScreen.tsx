import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { PlaceholderActions } from "../components/PlaceholderActions";
import { routes } from "../navigation/routes";
import type { RootStackParamList } from "../types/navigation";
import { PlaceholderScreen } from "./PlaceholderScreen";

type LoginScreenProps = NativeStackScreenProps<RootStackParamList, "Login">;

export function LoginScreen({ navigation }: LoginScreenProps) {
  return (
    <PlaceholderScreen
      title="Login"
      description="Supabase Auth ile login, register ve session akislari burada baslayacak."
    >
      <PlaceholderActions
        actions={[
          {
            label: "Dashboard'a gec",
            onPress: () => navigation.replace(routes.dashboard),
            variant: "primary"
          }
        ]}
      />
    </PlaceholderScreen>
  );
}
