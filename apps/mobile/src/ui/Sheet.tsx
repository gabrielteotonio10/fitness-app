import type React from "react";
import { useEffect, useRef, type ReactNode } from "react";
import { AccessibilityInfo, findNodeHandle, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useT } from "@/i18n";
import { useReducedMotion } from "./useReducedMotion";
import { useTheme } from "./theme";

/** Neutral dimming layer, readable over both themes. */
const SCRIM = "rgba(0, 0, 0, 0.5)";

type SheetProps = {
  visible: boolean;
  onClose: () => void;
  /** Already translated title; also used as the dialog's accessible name. */
  title: string;
  children: ReactNode;
};

/**
 * Modal bottom sheet. Tapping the scrim, the close button or the system back gesture closes it.
 * Content scrolls when it is taller than 85% of the screen, so large text sizes stay reachable.
 */
export function Sheet({ visible, onClose, title, children }: SheetProps) {
  const t = useT();
  const reduceMotion = useReducedMotion();
  const insets = useSafeAreaInsets();
  const { colors, spacing, radii, typography } = useTheme();
  const titleRef = useRef<React.ComponentRef<typeof Text>>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // Focus management (WCAG 2.4.3): move focus to the title on open, restore it to the opener on
  // close, and close on Escape on web. Native Modal already restores focus to the opener.
  useEffect(() => {
    if (!visible) return;
    const isWeb = Platform.OS === "web" && typeof document !== "undefined";
    const opener = isWeb ? document.activeElement : null;
    const timer = setTimeout(() => {
      const node = titleRef.current;
      if (!node) return;
      if (isWeb) {
        const el = node as unknown as HTMLElement;
        el.tabIndex = -1;
        el.focus?.();
      } else {
        const handle = findNodeHandle(node);
        if (handle != null) AccessibilityInfo.setAccessibilityFocus(handle);
      }
    }, 100);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current();
    };
    if (isWeb) document.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(timer);
      if (isWeb) {
        document.removeEventListener("keydown", onKey);
        (opener as HTMLElement | null)?.focus?.();
      }
    };
  }, [visible]);

  return (
    <Modal visible={visible} transparent animationType={reduceMotion ? "none" : "slide"} onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.root}>
        <Pressable
          accessible={false}
          importantForAccessibility="no"
          accessibilityElementsHidden
          focusable={false}
          onPress={onClose}
          style={[StyleSheet.absoluteFill, { backgroundColor: SCRIM }]}
        />
        <View
          accessibilityViewIsModal
          accessibilityRole="none"
          role="dialog"
          aria-modal
          accessibilityLabel={title}
          style={[
            styles.sheet,
            {
              backgroundColor: colors.surfaceRaised,
              borderTopLeftRadius: radii.lg,
              borderTopRightRadius: radii.lg,
              paddingBottom: insets.bottom + spacing.md,
              padding: spacing.md,
              gap: spacing.md,
            },
          ]}
        >
          <View style={styles.header}>
            <Text ref={titleRef} accessibilityRole="header" style={[typography.title, styles.title, { color: colors.text }]}>
              {title}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("common.close")}
              onPress={onClose}
              hitSlop={8}
              style={styles.close}
            >
              <Text style={[typography.title, { color: colors.textMuted }]} importantForAccessibility="no">
                ✕
              </Text>
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={{ gap: spacing.md }}>{children}</ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: "flex-end" },
  sheet: { maxHeight: "85%", width: "100%", maxWidth: 640, alignSelf: "center" },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  title: { flexShrink: 1 },
  close: { minWidth: 44, minHeight: 44, alignItems: "center", justifyContent: "center" },
});
