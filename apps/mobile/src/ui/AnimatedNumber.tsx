import { memo, useEffect, useRef, useState } from "react";
import { Text, type StyleProp, type TextStyle } from "react-native";
import { countUpValue } from "./motion";
import { useReducedMotion } from "./useReducedMotion";

interface Props {
  value: number;
  /** Formats the value for display (use Intl via @kinelo/i18n, never string concatenation). */
  format: (n: number) => string;
  durationMs?: number;
  style?: StyleProp<TextStyle>;
  numberOfLines?: number;
  /** Shrink long values (e.g. "12.346 kg" in pt-BR) instead of truncating them. */
  adjustsFontSizeToFit?: boolean;
}

/**
 * Number that counts up to `value` when it mounts or changes. Screen readers get only the final
 * value; under reduce motion the value is shown at once.
 */
function AnimatedNumberImpl({ value, format, durationMs = 700, style, numberOfLines, adjustsFontSizeToFit }: Props) {
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(0);
  const shownRef = useRef(0);

  useEffect(() => {
    if (reduced) {
      shownRef.current = value;
      setShown(value);
      return;
    }
    const from = shownRef.current;
    let start: number | null = null;
    let frame = 0;
    const step = (t: number) => {
      start ??= t;
      const next = countUpValue(from, value, t - start, durationMs);
      shownRef.current = next;
      setShown(next);
      if (next !== value) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value, durationMs, reduced]);

  return (
    <Text style={[{ fontVariant: ["tabular-nums"] }, style]} numberOfLines={numberOfLines} adjustsFontSizeToFit={adjustsFontSizeToFit} minimumFontScale={adjustsFontSizeToFit ? 0.7 : undefined} accessibilityLabel={format(value)}>
      {format(shown)}
    </Text>
  );
}

export const AnimatedNumber = memo(AnimatedNumberImpl);
