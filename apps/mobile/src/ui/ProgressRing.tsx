import { useEffect, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import Animated, { Easing, useAnimatedProps, useSharedValue, withTiming } from "react-native-reanimated";
import { clamp01, ringGeometry } from "./motion";
import { useTheme } from "./theme";
import { useReducedMotion } from "./useReducedMotion";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface Props {
  /** 0..1; values outside are clamped. */
  progress: number;
  size?: number;
  stroke?: number;
  color?: string;
  /** Spoken name of the ring, for example "Workout progress". */
  accessibilityLabel: string;
  /** Content centred inside the ring (usually an AnimatedNumber); hidden from screen readers. */
  children?: ReactNode;
}

/**
 * Circular progress ring drawn with SVG. The arc sweeps to its value with an ease-out timing;
 * under reduce motion it jumps straight there. Exposed to assistive tech as a progress bar.
 */
export function ProgressRing({ progress, size = 120, stroke = 12, color, accessibilityLabel, children }: Props) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const value = clamp01(progress);
  const { radius, circumference } = ringGeometry(size, stroke, value);
  const drawn = useSharedValue(0);

  useEffect(() => {
    drawn.value = reduced ? value : withTiming(value, { duration: 900, easing: Easing.out(Easing.cubic) });
  }, [value, reduced, drawn]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - drawn.value),
  }));

  const center = size / 2;
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(value * 100) }}
      style={{ width: size, height: size }}
    >
      <Svg width={size} height={size} style={styles.rotate}>
        <Circle cx={center} cy={center} r={radius} stroke={colors.border} strokeWidth={stroke} fill="none" />
        <AnimatedCircle
          cx={center}
          cy={center}
          r={radius}
          stroke={color ?? colors.accent}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${circumference} ${circumference}`}
          fill="none"
          animatedProps={animatedProps}
        />
      </Svg>
      {children ? (
        <View
          style={[StyleSheet.absoluteFill, styles.center]}
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          {children}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  rotate: { transform: [{ rotate: "-90deg" }] },
  center: { alignItems: "center", justifyContent: "center" },
});
