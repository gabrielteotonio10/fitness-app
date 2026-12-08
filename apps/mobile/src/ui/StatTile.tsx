import { StyleSheet, Text, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { AnimatedNumber } from "./AnimatedNumber";
import { useTheme } from "./theme";

interface Props {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: number;
  format: (n: number) => string;
}

/** Card tile with an icon, an animated headline number and a caption; read as one element. */
export function StatTile({ icon, label, value, format }: Props) {
  const { colors, radii, spacing, typography } = useTheme();
  return (
    <View
      accessible
      accessibilityLabel={`${label}: ${format(value)}`}
      style={[styles.tile, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.lg, padding: spacing.md, gap: spacing.xs }]}
    >
      <Ionicons name={icon} size={20} color={colors.accent} />
      <AnimatedNumber value={value} format={format} numberOfLines={1} adjustsFontSizeToFit style={[typography.title, { color: colors.text }]} />
      <Text numberOfLines={2} style={[typography.caption, { color: colors.textMuted }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { borderWidth: 1, minHeight: 112 },
});
