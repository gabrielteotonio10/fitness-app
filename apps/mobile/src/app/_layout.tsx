import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useLocalePreference } from "@/i18n";
import { ToastHost } from "@/ui/Toast";
import { useTheme } from "@/ui/theme";

export default function RootLayout() {
  // Subscribing here re-renders every screen when the language changes.
  useLocalePreference();
  const { colors } = useTheme();
  return (
    <>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }} />
      <ToastHost />
    </>
  );
}
