import { memo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { minTouchTarget } from "@kinelo/design-tokens";
import { useFocusRing } from "./useFocusRing";
import { useTheme } from "./theme";

interface Props {
  title: string;
  subtitle?: string;
  value?: string;
  onPress?: () => void;
  /** Marks the row as the current choice in a single-select list. */
  selected?: boolean;
}

function ListRowImpl({ title, subtitle, value, onPress, selected }: Props) {
  const { colors, radii, spacing, typography } = useTheme();
  const { focused, handlers } = useFocusRing();
  const label = [title, subtitle, value].filter(Boolean).join(", ");
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      {...handlers}
      accessibilityRole={onPress ? (selected === undefined ? "button" : "radio") : "text"}
      accessibilityLabel={label}
      accessibilityState={selected === undefined ? undefined : { selected, checked: selected }}
      style={[
        styles.row,
        {
          paddingVertical: spacing.sm,
          gap: spacing.md,
          borderRadius: radii.md,
          borderWidth: 2,
          borderColor: focused ? colors.focusRing : "transparent",
        },
      ]}
    >
      <View style={styles.flex}>
        <Text style={[typography.body, { color: colors.text }]}>{title}</Text>
        {subtitle ? <Text style={[typography.caption, { color: colors.textMuted }]}>{subtitle}</Text> : null}
      </View>
      {value ? <Text style={[typography.body, { color: colors.textMuted }]}>{value}</Text> : null}
      {selected ? <Text style={[typography.body, { color: colors.text }]} importantForAccessibility="no" accessibilityElementsHidden aria-hidden>✓</Text> : null}
    </Pressable>
  );
}

export const ListRow = memo(ListRowImpl);

const styles = StyleSheet.create({
  row: { minHeight: minTouchTarget, flexDirection: "row", alignItems: "center" },
  flex: { flex: 1 },
});
