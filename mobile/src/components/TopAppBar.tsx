import { MaterialIcons } from "@expo/vector-icons";
import { useNavigation, type NavigationProp } from "@react-navigation/native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { strings } from "../constants/strings";
import { colors, fonts, spacing } from "../constants/theme";
import { routes } from "../navigation/routes";
import type { MainTabParamList, RootStackParamList } from "../types/navigation";

export function TopAppBar() {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();

  function openTab(screen: keyof MainTabParamList) {
    // `pop` returns to the existing tabs instead of stacking a second copy.
    navigation.navigate(routes.main, { screen }, { pop: true });
  }

  return (
    <View style={styles.bar}>
      <Pressable
        accessibilityLabel={strings.topBar.home}
        accessibilityRole="button"
        onPress={() => openTab(routes.dashboard)}
        style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
      >
        <MaterialIcons color={colors.primary} name="menu" size={25} />
      </Pressable>
      <Text style={styles.brandTitle}>{strings.brand}</Text>
      <Pressable
        accessibilityLabel={strings.topBar.profile}
        accessibilityRole="button"
        onPress={() => openTab(routes.profile)}
        style={({ pressed }) => [
          styles.iconButton,
          styles.avatarButton,
          pressed && styles.pressed
        ]}
      >
        <MaterialIcons color={colors.muted} name="person" size={24} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    alignItems: "center",
    backgroundColor: colors.background,
    flexDirection: "row",
    justifyContent: "space-between",
    minHeight: 56,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    shadowColor: colors.text,
    shadowOffset: { height: 1, width: 0 },
    shadowOpacity: 0.08,
    shadowRadius: 5,
    elevation: 2,
    zIndex: 2
  },
  iconButton: {
    alignItems: "center",
    borderRadius: 999,
    height: 40,
    justifyContent: "center",
    width: 40
  },
  avatarButton: {
    backgroundColor: colors.surfaceLow,
    borderColor: colors.border,
    borderWidth: 1
  },
  pressed: {
    backgroundColor: colors.surfaceLow,
    opacity: 0.78
  },
  brandTitle: {
    color: colors.primary,
    fontFamily: fonts.headline,
    fontSize: 24,
    fontWeight: "700",
    lineHeight: 32
  }
});
