import type { ReactNode } from "react";
import { Pressable } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { minTouchTarget, motion } from "@kinelo/design-tokens";
import { haptics } from "./haptics";
import { useFocusRing } from "./useFocusRing";
import { useTheme } from "./theme";
import { useReducedMotion } from "./useReducedMotion";

interface Props {
  onPress: () => void;
  /** Spoken name; must start with the visible title (WCAG 2.5.3 label in name). */
  accessibilityLabel: string;
  accessibilityHint?: string;
  children: ReactNode;
  /** Card fills its row slot (for grids of action cards). */
  flex?: boolean;
  /** Keeps cards in a grid the same height. */
  minHeight?: number;
}

/**
 * Card-shaped button with spring press feedback (scales to 97%) and a light haptic tap.
 * Under reduce motion the press shows as a colour change only.
 */
export function PressableCard({ onPress, accessibilityLabel, accessibilityHint, children, flex, minHeight = minTouchTarget }: Props) {
  const { colors, radii, spacing } = useTheme();
  const reduced = useReducedMotion();
  const { focused, handlers } = useFocusRing();
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Animated.View style={[{ flex: flex ? 1 : undefined }, animatedStyle]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}
        onPress={() => {
          haptics.tap();
          onPress();
        }}
        onPressIn={() => {
          if (!reduced) scale.value = withSpring(0.97, motion.spring);
        }}
        onPressOut={() => {
          scale.value = reduced ? 1 : withSpring(1, motion.spring);
        }}
        {...handlers}
        style={({ pressed }) => ({
          flexGrow: 1,
          minHeight,
          backgroundColor: pressed ? colors.surfaceRaised : colors.surface,
          borderColor: focused ? colors.focusRing : colors.border,
          borderWidth: focused ? 2 : 1,
          borderRadius: radii.lg,
          padding: spacing.md,
          gap: spacing.sm,
        })}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
}
