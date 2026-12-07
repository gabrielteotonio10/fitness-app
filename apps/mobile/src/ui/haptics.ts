import { Platform } from "react-native";
import * as Haptics from "expo-haptics";

/**
 * Thin haptics helper: no-op on web and never throws (haptics are a nicety, not a requirement).
 * iOS and Android respect the system haptics setting.
 */
function safe(run: () => Promise<void>): void {
  if (Platform.OS === "web") return;
  run().catch(() => undefined);
}

export const haptics = {
  /** Light tap for presses on cards and secondary actions. */
  tap: () => safe(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  /** Selection change (chips, segmented controls, pickers). */
  selection: () => safe(() => Haptics.selectionAsync()),
  /** Success (set completed, goal reached, PR). */
  success: () => safe(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
};
