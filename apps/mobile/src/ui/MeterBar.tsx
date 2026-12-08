import { memo, useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { useReducedMotion } from "./useReducedMotion";
import { useTheme } from "./theme";

interface Props {
  /** 0..1; values above 1 fill the bar (the caller shows the overshoot as text). */
  progress: number;
  color: string;
  height?: number;
}

/**
 * Thin animated progress bar for macros and water. Decorative: callers put the value in text next
 * to it, so it is hidden from screen readers. Reduce motion shows the final width at once.
 */
function MeterBarImpl({ progress, color, height = 8 }: Props) {
  const { colors, radii } = useTheme();
  const reduced = useReducedMotion();
  const clamped = Math.max(0, Math.min(1, Number.isFinite(progress) ? progress : 0));
  const width = useSharedValue(reduced ? clamped : 0);
  useEffect(() => {
    width.value = reduced ? clamped : withTiming(clamped, { duration: 650, easing: Easing.out(Easing.cubic) });
  }, [clamped, reduced, width]);
  const fill = useAnimatedStyle(() => ({ width: `${width.value * 100}%` }));
  return (
    <View
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      style={[styles.track, { height, borderRadius: radii.pill, backgroundColor: colors.border }]}
    >
      <Animated.View style={[styles.fill, { backgroundColor: color, borderRadius: radii.pill }, fill]} />
    </View>
  );
}

export const MeterBar = memo(MeterBarImpl);

const styles = StyleSheet.create({
  track: { width: "100%", overflow: "hidden" },
  fill: { height: "100%" },
});
