import { useEffect, useState, useSyncExternalStore } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useT } from "@/i18n";
import { useTheme } from "./theme";
import { toastDuration, toastStore, type ToastItem } from "./toastStore";

/** Show a short, non-blocking message. Pass an already translated string. */
export const showToast = toastStore.show;

function ToastView({ item }: { item: ToastItem }) {
  const t = useT();
  const { colors, spacing, radii, typography } = useTheme();
  // The dismiss timer is paused while the pointer hovers or keyboard focus is on the toast.
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return;
    const timer = setTimeout(() => toastStore.dismiss(item.id), toastDuration(item.kind, item.action !== undefined));
    return () => clearTimeout(timer);
  }, [item.id, item.kind, item.action, paused]);
  // Colour is never the only cue: errors and successes also differ by the leading mark.
  const accent = item.kind === "error" ? colors.danger : item.kind === "success" ? colors.success : colors.border;
  const mark = item.kind === "error" ? "!" : item.kind === "success" ? "✓" : "i";
  const markView = (
    <Text
      style={[typography.body, { color: item.kind === "info" ? colors.textMuted : accent }]}
      importantForAccessibility="no"
      accessibilityElementsHidden
      aria-hidden
    >
      {mark}
    </Text>
  );
  const shell = [
    styles.toast,
    {
      backgroundColor: colors.surfaceRaised,
      borderColor: accent,
      borderRadius: radii.md,
      padding: spacing.md,
      gap: spacing.sm,
    },
  ];
  const pause = {
    onHoverIn: () => setPaused(true),
    onHoverOut: () => setPaused(false),
    onFocus: () => setPaused(true),
    onBlur: () => setPaused(false),
  };
  if (item.action) {
    // With an action the toast is a group of two separate buttons (never a button inside a button).
    return (
      <View style={[shell, { paddingVertical: spacing.xs }]}>
        {markView}
        <Text style={[typography.body, styles.message, { color: colors.text }]}>{item.message}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={item.action.label}
          {...pause}
          onPress={() => toastStore.act(item.id)}
          hitSlop={4}
          style={({ pressed }) => [styles.actionButton, { borderRadius: radii.sm, opacity: pressed ? 0.6 : 1 }]}
        >
          <Text style={[typography.body, styles.actionLabel, { color: colors.accent }]}>{item.action.label}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("common.dismiss")}
          {...pause}
          onPress={() => toastStore.dismiss(item.id)}
          style={({ pressed }) => [styles.actionButton, { borderRadius: radii.sm, opacity: pressed ? 0.6 : 1 }]}
        >
          <Text style={[typography.body, { color: colors.textMuted }]} aria-hidden>
            ×
          </Text>
        </Pressable>
      </View>
    );
  }
  return (
    <Pressable
      // No role="alert": the host live region already announces it, so it is spoken once.
      accessibilityRole="button"
      accessibilityLabel={item.message}
      {...pause}
      accessibilityHint={t("common.dismiss")}
      onPress={() => toastStore.dismiss(item.id)}
      style={shell}
    >
      {markView}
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
  actionButton: { minWidth: 44, minHeight: 44, paddingHorizontal: 8, alignItems: "center", justifyContent: "center" },
  actionLabel: { fontWeight: "700" },
});
