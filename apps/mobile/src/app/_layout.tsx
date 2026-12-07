import { StyleSheet } from "react-native";
import { Stack } from "expo-router";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { StatusBar } from "expo-status-bar";
import { useLocalePreference } from "@/i18n";
import { useDocumentLocale } from "@/i18n/useDocumentLocale";
import { ToastHost } from "@/ui/Toast";
import { useTheme } from "@/ui/theme";

export default function RootLayout() {
  // Subscribing here re-renders every screen when the language changes.
  useLocalePreference();
  useDocumentLocale();
  const { colors } = useTheme();
  // Gesture root: required by swipeable rows and future drag to reorder (gesture-handler docs).
  return (
    <GestureHandlerRootView style={styles.root}>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }} />
      <ToastHost />
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({ root: { flex: 1 } });
