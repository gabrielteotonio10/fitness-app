import Ionicons from "@expo/vector-icons/Ionicons";
import type { ColorValue } from "react-native";
import { Tabs } from "expo-router";
import { useT } from "@/i18n";
import { useTheme } from "@/ui/theme";

const MAX_CONTENT_WIDTH = 720;

type IconName = keyof typeof Ionicons.glyphMap;

/**
 * Icons are decorative (the tab label carries the name). The active tab uses the filled glyph
 * and the inactive one the outline, so the state never relies on colour alone (WCAG 1.4.1).
 */
function tabIcon(filled: IconName, outline: IconName) {
  return function TabIcon({ color, size, focused }: { color: ColorValue; size: number; focused: boolean }) {
    return <Ionicons name={focused ? filled : outline} size={size} color={typeof color === "string" ? color : undefined} />;
  };
}

export default function TabsLayout() {
  const t = useT();
  const { colors } = useTheme();
  return (
    <Tabs
      screenOptions={{
        // Cap the content width on large screens (U-003); the page background still fills the window.
        sceneStyle: { backgroundColor: colors.background, width: "100%", maxWidth: MAX_CONTENT_WIDTH, alignSelf: "center" },
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
      }}
    >
      <Tabs.Screen name="index" options={{ title: t("tabs.today"), tabBarIcon: tabIcon("home", "home-outline") }} />
      <Tabs.Screen name="train" options={{ title: t("tabs.train"), tabBarIcon: tabIcon("barbell", "barbell-outline") }} />
      <Tabs.Screen
        name="nutrition"
        options={{ title: t("tabs.nutrition"), tabBarIcon: tabIcon("restaurant", "restaurant-outline") }}
      />
      <Tabs.Screen name="body" options={{ title: t("tabs.body"), tabBarIcon: tabIcon("body", "body-outline") }} />
      <Tabs.Screen
        name="profile"
        options={{ title: t("tabs.profile"), tabBarIcon: tabIcon("person", "person-outline") }}
      />
    </Tabs>
  );
}
