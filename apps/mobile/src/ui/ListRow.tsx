import { Pressable, StyleSheet, Text, View } from "react-native";
import { minTouchTarget } from "@kinelo/design-tokens";
import { useTheme } from "./theme";

interface Props {
  title: string;
  subtitle?: string;
  value?: string;
  onPress?: () => void;
}

export function ListRow({ title, subtitle, value, onPress }: Props) {
  const { colors, spacing, typography } = useTheme();
  const label = [title, subtitle, value].filter(Boolean).join(", ");
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? "button" : "text"}
      accessibilityLabel={label}
      style={[styles.row, { paddingVertical: spacing.sm, gap: spacing.md }]}
    >
      <View style={styles.flex}>
        <Text style={[typography.body, { color: colors.text }]}>{title}</Text>
        {subtitle ? <Text style={[typography.caption, { color: colors.textMuted }]}>{subtitle}</Text> : null}
      </View>
      {value ? <Text style={[typography.body, { color: colors.textMuted }]}>{value}</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: minTouchTarget, flexDirection: "row", alignItems: "center" },
  flex: { flex: 1 },
});
