import type { ReactNode } from "react";
import Animated, { FadeInDown, ReduceMotion } from "react-native-reanimated";
import { useReducedMotion } from "./useReducedMotion";

interface Props {
  children: ReactNode;
  /** Position in a staggered group; each step adds 60 ms of delay. */
  index?: number;
}

/**
 * Fades and lifts content in when it mounts, staggered by `index`. No animation at all when the
 * OS asks for reduced motion (checked by the hook and by Reanimated's own ReduceMotion.System).
 */
export function Reveal({ children, index = 0 }: Props) {
  const reduced = useReducedMotion();
  const entering = reduced
    ? undefined
    : FadeInDown.duration(280)
        .delay(Math.min(index, 8) * 60)
        .reduceMotion(ReduceMotion.System);
  return entering ? <Animated.View entering={entering}>{children}</Animated.View> : <>{children}</>;
}
