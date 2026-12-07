import { View } from "react-native";
import type { ReactNode } from "react";
import { useT } from "@/i18n";
import { useTheme } from "./theme";

interface Props {
  width?: number | `${number}%`;
  height?: number;
}

/** Static placeholder block (no shimmer, so nothing to disable for reduce motion). */
export function Skeleton({ width = "100%", height = 16 }: Props) {
  const { colors, radii } = useTheme();
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ width, height, backgroundColor: colors.surfaceRaised, borderRadius: radii.sm }}
    />
  );
}

/** Groups skeleton blocks into one busy element that screen readers announce as "Loading". */
export function SkeletonGroup({ children }: { children: ReactNode }) {
  const t = useT();
  return (
    <View accessible accessibilityLabel={t("common.loading")} accessibilityState={{ busy: true }} aria-busy>
      {children}
    </View>
  );
}
