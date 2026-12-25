import { MaterialIcons } from "@expo/vector-icons";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { TopAppBar } from "../components/TopAppBar";
import { strings } from "../constants/strings";
import { colors, fonts, spacing } from "../constants/theme";
import { routes } from "../navigation/routes";
import type { MainTabScreenProps } from "../types/navigation";

type AddScreenProps = MainTabScreenProps<"Add">;

type AddOption = {
  title: string;
  description: string;
  icon: keyof typeof MaterialIcons.glyphMap;
  route: "AddExpense" | "AddIncome";
};

const addOptions: AddOption[] = [
  {
    title: strings.common.addExpense,
    description: strings.add.expenseDescription,
    icon: "remove-circle",
    route: routes.addExpense
  },
  {
    title: strings.common.addIncome,
    description: strings.add.incomeDescription,
    icon: "add-circle",
    route: routes.addIncome
  }
];

export function AddScreen({ navigation }: AddScreenProps) {
  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.safeArea}>
      <View style={styles.screen}>
        <TopAppBar />
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.content}>
            <View style={styles.header}>
              <Text style={styles.title}>{strings.tabs.add}</Text>
              <Text style={styles.subtitle}>
                {strings.add.subtitle}
              </Text>
            </View>

            <View style={styles.optionList}>
              {addOptions.map((item) => (
                <Pressable
                  accessibilityRole="button"
                  key={item.route}
                  onPress={() => navigation.navigate(item.route)}
                  style={({ pressed }) => [
                    styles.optionCard,
                    pressed && styles.optionCardPressed
                  ]}
                >
                  <View style={styles.optionIconWrap}>
                    <MaterialIcons
                      color={colors.primary}
                      name={item.icon}
                      size={28}
                    />
                  </View>
                  <View style={styles.optionTextWrap}>
                    <Text style={styles.optionTitle}>{item.title}</Text>
                    <Text style={styles.optionDescription}>
                      {item.description}
                    </Text>
                  </View>
                  <MaterialIcons
                    color={colors.secondary}
                    name="chevron-right"
                    size={24}
                  />
                </Pressable>
              ))}
            </View>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.background,
    flex: 1
  },
  screen: {
    flex: 1
  },
  scrollContent: {
    alignItems: "center",
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.md,
    paddingTop: 20
  },
  content: {
    gap: spacing.lg,
    maxWidth: 448,
    width: "100%"
  },
  header: {
    gap: 4
  },
  title: {
    color: colors.text,
    fontFamily: fonts.headline,
    fontSize: 32,
    fontWeight: "700",
    lineHeight: 40
  },
  subtitle: {
    color: colors.muted,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 20
  },
  optionList: {
    gap: 12
  },
  optionCard: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: "row",
    gap: spacing.md,
    minHeight: 96,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    shadowColor: colors.text,
    shadowOffset: { height: 2, width: 0 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2
  },
  optionCardPressed: {
    opacity: 0.76,
    transform: [{ scale: 0.98 }]
  },
  optionIconWrap: {
    alignItems: "center",
    backgroundColor: colors.primaryMuted,
    borderRadius: 999,
    height: 52,
    justifyContent: "center",
    width: 52
  },
  optionTextWrap: {
    flex: 1,
    gap: 3,
    minWidth: 0
  },
  optionTitle: {
    color: colors.text,
    fontFamily: fonts.headline,
    fontSize: 18,
    fontWeight: "700",
    lineHeight: 24
  },
  optionDescription: {
    color: colors.muted,
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 18
  }
});
