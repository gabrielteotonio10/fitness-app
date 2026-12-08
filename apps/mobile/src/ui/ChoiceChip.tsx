import { memo } from "react";
import { Pressable, Text } from "react-native";
import { minTouchTarget } from "@kinelo/design-tokens";
import { haptics } from "./haptics";
import { useFocusRing } from "./useFocusRing";
import { useTheme } from "./theme";

interface Props {
  label: string;
  selected: boolean;
  onPress: () => void;
  accessibilityLabel?: string;
}

/** Selectable pill (meal, portion, range). Selected state is shown by fill and announced. */
function ChoiceChipImpl({ label, selected, onPress, accessibilityLabel }: Props) {
  const { colors, radii, spacing, typography } = useTheme();
  const { focused, handlers } = useFocusRing();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={accessibilityLabel ?? label}
      onPress={() => {
        haptics.selection();
        onPress();
      }}
      {...handlers}
      style={({ pressed }) => ({
        minHeight: minTouchTarget,
        justifyContent: "center",
        paddingHorizontal: spacing.md,
        borderRadius: radii.pill,
        borderWidth: focused ? 2 : 1,
        borderColor: focused ? colors.focusRing : selected ? colors.accent : colors.borderStrong,
        backgroundColor: selected ? colors.accent : pressed ? colors.surfaceRaised : colors.surface,
        opacity: pressed ? 0.85 : 1,
      })}
    >
      <Text numberOfLines={1} style={[typography.caption, { color: selected ? colors.onAccent : colors.text, fontWeight: "600" }]}>
        {label}
      </Text>
    </Pressable>
  );
}

export const ChoiceChip = memo(ChoiceChipImpl);
