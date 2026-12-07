import { View } from "react-native";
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
