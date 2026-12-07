import { Tabs } from "expo-router";
import { t } from "@/i18n/strings";

export default function TabsLayout() {
  return (
    <Tabs>
      <Tabs.Screen name="index" options={{ title: t("tabs.today") }} />
      <Tabs.Screen name="train" options={{ title: t("tabs.train") }} />
      <Tabs.Screen name="nutrition" options={{ title: t("tabs.nutrition") }} />
      <Tabs.Screen name="body" options={{ title: t("tabs.body") }} />
      <Tabs.Screen name="profile" options={{ title: t("tabs.profile") }} />
    </Tabs>
  );
}
