import { Pressable, StyleSheet, Text, View } from "react-native";
import { minTouchTarget } from "@kinelo/design-tokens";
import { useTheme } from "./theme";

interface Props {
  title: string;
  subtitle?: string;
  value?: string;
  onPress?: () => void;
  /** Marks the row as the current choice in a single-select list. */
  selected?: boolean;
}

export function ListRow({ title, subtitle, value, onPress, selected }: Props) {
  const { colors, spacing, typography } = useTheme();
  const label = [title, subtitle, value].filter(Boolean).join(", ");
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? (selected === undefined ? "button" : "radio") : "text"}
      accessibilityLabel={label}
      accessibilityState={selected === undefined ? undefined : { selected, checked: selected }}
      style={[styles.row, { paddingVertical: spacing.sm, gap: spacing.md }]}
    >
      <View style={styles.flex}>
        <Text style={[typography.body, { color: colors.text }]}>{title}</Text>
        {subtitle ? <Text style={[typography.caption, { color: colors.textMuted }]}>{subtitle}</Text> : null}
      </View>
      {value ? <Text style={[typography.body, { color: colors.textMuted }]}>{value}</Text> : null}
      {selected ? <Text style={[typography.body, { color: colors.text }]} importantForAccessibility="no">✓</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: minTouchTarget, flexDirection: "row", alignItems: "center" },
  flex: { flex: 1 },
});
