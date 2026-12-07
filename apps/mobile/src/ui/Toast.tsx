import { useEffect, useSyncExternalStore } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useT } from "@/i18n";
import { useTheme } from "./theme";
import { TOAST_DURATION_MS, toastStore, type ToastItem } from "./toastStore";

/** Show a short, non-blocking message. Pass an already translated string. */
export const showToast = toastStore.show;

function ToastView({ item }: { item: ToastItem }) {
  const t = useT();
  const { colors, spacing, radii, typography } = useTheme();
  useEffect(() => {
    const timer = setTimeout(() => toastStore.dismiss(item.id), TOAST_DURATION_MS);
    return () => clearTimeout(timer);
  }, [item.id]);
  // Colour is never the only cue: errors and successes also differ by the leading mark.
  const accent = item.kind === "error" ? colors.danger : item.kind === "success" ? colors.success : colors.border;
  const mark = item.kind === "error" ? "!" : item.kind === "success" ? "✓" : "i";
  return (
    <Pressable
      accessibilityRole="alert"
      accessibilityLabel={item.message}
      accessibilityHint={t("gallery.dismiss")}
      onPress={() => toastStore.dismiss(item.id)}
      style={[
        styles.toast,
        {
          backgroundColor: colors.surfaceRaised,
          borderColor: accent,
          borderRadius: radii.md,
          padding: spacing.md,
          gap: spacing.sm,
        },
      ]}
    >
      <Text style={[typography.body, { color: accent }]} importantForAccessibility="no">
        {mark}
      </Text>
      <Text style={[typography.body, styles.message, { color: colors.text }]}>{item.message}</Text>
    </Pressable>
  );
}

/** Mount once at the app root, above the navigator. */
export function ToastHost() {
  const items = useSyncExternalStore(toastStore.subscribe, toastStore.getSnapshot, toastStore.getSnapshot);
  const insets = useSafeAreaInsets();
  const { spacing } = useTheme();
  if (items.length === 0) return null;
  return (
    <View
      pointerEvents="box-none"
      accessibilityLiveRegion="polite"
      style={[styles.host, { bottom: insets.bottom + spacing.md, gap: spacing.sm, paddingHorizontal: spacing.md }]}
    >
      {items.map((item) => (
        <ToastView key={item.id} item={item} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  host: {
    position: Platform.OS === "web" ? ("fixed" as "absolute") : "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
  },
  toast: { flexDirection: "row", alignItems: "center", borderWidth: 1, maxWidth: 480, minHeight: 48 },
  message: { flexShrink: 1 },
});
