import { MaterialIcons } from "@expo/vector-icons";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fonts } from "../constants/theme";
import type { MainTabParamList } from "../types/navigation";

const tabIcons: Record<
  keyof MainTabParamList,
  keyof typeof MaterialIcons.glyphMap
> = {
  Dashboard: "dashboard",
  Add: "add-circle",
  Budget: "account-balance-wallet",
  Insights: "insights",
  Profile: "person"
};

export function BottomTabBar({
  descriptors,
  insets,
  navigation,
  state
}: BottomTabBarProps) {
  return (
    <View style={styles.background}>
      <View
        role="tablist"
        style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 12) }]}
      >
        {state.routes.map((route, index) => {
          const isActive = state.index === index;
          const label = descriptors[route.key].options.title ?? route.name;

          function handlePress() {
            const event = navigation.emit({
              type: "tabPress",
              target: route.key,
              canPreventDefault: true
            });

            if (!isActive && !event.defaultPrevented) {
              navigation.navigate(route.name, route.params);
            }
          }

          return (
            <Pressable
              aria-selected={isActive}
              key={route.key}
              onPress={handlePress}
              role="tab"
              style={({ pressed }) => [
                styles.item,
                isActive && styles.itemActive,
                pressed && styles.itemPressed
              ]}
            >
              <MaterialIcons
                color={isActive ? "#f6fff5" : colors.secondary}
                name={tabIcons[route.name as keyof MainTabParamList]}
                size={22}
              />
              <Text
                numberOfLines={1}
                style={[styles.label, isActive && styles.labelActive]}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  background: {
    backgroundColor: colors.background
  },
  bar: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    borderWidth: 1,
    flexDirection: "row",
    justifyContent: "space-around",
    paddingHorizontal: 8,
    paddingTop: 10,
    shadowColor: colors.text,
    shadowOffset: { height: -2, width: 0 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 8
  },
  item: {
    alignItems: "center",
    borderRadius: 12,
    flex: 1,
    gap: 3,
    justifyContent: "center",
    maxWidth: 70,
    minHeight: 52,
    paddingHorizontal: 3,
    paddingVertical: 5
  },
  itemActive: {
    backgroundColor: colors.primaryContainer,
    borderRadius: 999,
    maxWidth: 76,
    transform: [{ translateY: -8 }]
  },
  itemPressed: {
    opacity: 0.72,
    transform: [{ scale: 0.96 }]
  },
  label: {
    color: colors.secondary,
    fontFamily: fonts.label,
    fontSize: 10,
    fontWeight: "500",
    lineHeight: 14
  },
  labelActive: {
    color: "#f6fff5",
    fontWeight: "700"
  }
});
