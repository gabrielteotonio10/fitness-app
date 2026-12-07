import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useLocalePreference } from "@/i18n";

export default function RootLayout() {
  // Subscribing here re-renders every screen when the language changes.
  useLocalePreference();
  return (
    <>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false }} />
    </>
  );
}
