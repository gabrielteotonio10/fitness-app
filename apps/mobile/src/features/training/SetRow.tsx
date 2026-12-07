import { memo, useRef, useState } from "react";
import { AccessibilityInfo, Pressable, StyleSheet, Text, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import ReanimatedSwipeable, { type SwipeableMethods } from "react-native-gesture-handler/ReanimatedSwipeable";
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring, type SharedValue } from "react-native-reanimated";
import { minTouchTarget, motion } from "@kinelo/design-tokens";
import { formatNumber, kgToLb, lbToKg, massUnitLabel, parseLocalizedNumber, type UnitSystem } from "@kinelo/i18n";
import type { SessionSet } from "@kinelo/shared";
import { currentLocale, useT } from "@/i18n";
import { haptics } from "@/ui/haptics";
import { showToast } from "@/ui/Toast";
import { TextField } from "@/ui/TextField";
import { useTheme } from "@/ui/theme";
import { useFocusRing } from "@/ui/useFocusRing";
import { useReducedMotion } from "@/ui/useReducedMotion";
import { workoutStore } from "./workoutStoreInstance";

interface Props {
  entryId: string;
  set: SessionSet;
  index: number;
  system: UnitSystem;
}

/** Width of the set-number and done columns; the header in ExerciseCard uses the same values. */
export const SET_BADGE_WIDTH = 36;
export const SET_CHECK_WIDTH = minTouchTarget;

function display(kg: number, system: UnitSystem): string {
  if (kg === 0) return "";
  const v = system === "imperial" ? Math.round(kgToLb(kg) * 10) / 10 : kg;
  return formatNumber(v, currentLocale(), { maximumFractionDigits: 1 });
}

/**
 * One set as a dense table row: number badge, weight, reps and a round done button.
 * Completing a set pops the button with a spring and a success haptic (colour change only under
 * reduce motion). Swiping left reveals a remove action; screen readers get the same action on the
 * set badge, so nothing depends on the gesture.
 */
export const SetRow = memo(function SetRow({ entryId, set, index, system }: Props) {
  const t = useT();
  const { spacing, typography, colors, radii } = useTheme();
  const reduced = useReducedMotion();
  const check = useFocusRing();
  const swipeRef = useRef<SwipeableMethods>(null);
  const [weight, setWeight] = useState(display(set.weightKg, system));
  const [reps, setReps] = useState(set.reps > 0 ? String(set.reps) : "");
  const [problem, setProblem] = useState(false);
  const done = set.completedAt !== undefined;
  // Spoken form ("quilogramas") so screen readers do not spell out "k g".
  const unit = massUnitLabel(system, currentLocale(), "long");
  const n = index + 1;
  const scale = useSharedValue(1);
  const checkStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  function onWeight(text: string) {
    setWeight(text);
    const v = text.trim() === "" ? 0 : parseLocalizedNumber(text, currentLocale());
    if (v !== null && Number.isFinite(v) && v >= 0) {
      workoutStore.updateSet(entryId, set.id, { weightKg: system === "imperial" ? lbToKg(v) : v });
    }
  }

  function onReps(text: string) {
    setReps(text);
    const v = text.trim() === "" ? 0 : Number(text);
    if (Number.isInteger(v) && v >= 0) workoutStore.updateSet(entryId, set.id, { reps: v });
  }

  function toggle() {
    if (done) {
      workoutStore.uncompleteSet(entryId, set.id);
      haptics.selection();
      return;
    }
    const ok = workoutStore.completeSet(entryId, set.id);
    setProblem(!ok);
    if (!ok) return;
    haptics.success();
    AccessibilityInfo.announceForAccessibility(t("workout.setDoneAnnounce", { n }));
    if (!reduced) scale.value = withSequence(withSpring(1.18, motion.spring), withSpring(1, motion.spring));
  }

  function remove() {
    swipeRef.current?.close();
    haptics.tap();
    const removed = workoutStore.removeSet(entryId, set.id);
    if (!removed) return;
    // Undo puts the set back where it was, values and done state included.
    showToast(t("workout.setRemoved", { n }), "info", {
      label: t("workout.undo"),
      onPress: () => {
        if (workoutStore.restoreSet(entryId, removed.set, removed.index)) haptics.selection();
      },
    });
  }

  const renderRightActions = (progress: SharedValue<number>) => (
    <RemoveAction progress={progress} label={t("workout.removeSet")} onPress={remove} />
  );

  return (
    <View>
      <ReanimatedSwipeable
        ref={swipeRef}
        friction={2}
        rightThreshold={40}
        overshootRight={false}
        renderRightActions={renderRightActions}
      >
        <View
          style={[
            styles.row,
            {
              gap: spacing.sm,
              backgroundColor: done ? colors.surfaceRaised : colors.surface,
              borderRadius: radii.md,
              paddingVertical: spacing.xs,
            },
          ]}
        >
          <View
            accessible
            accessibilityLabel={t("workout.setN", { n })}
            accessibilityActions={[{ name: "delete", label: t("workout.removeSet") }]}
            onAccessibilityAction={(e) => {
              if (e.nativeEvent.actionName === "delete") remove();
            }}
            style={[
              styles.badge,
              { borderRadius: radii.pill, backgroundColor: done ? colors.accent : colors.surfaceRaised },
            ]}
          >
            <Text style={[typography.caption, styles.badgeText, { color: done ? colors.onAccent : colors.textMuted }]}>
              {formatNumber(n, currentLocale())}
            </Text>
          </View>
          <View style={styles.field}>
            <TextField
              label={t("workout.setField", { n, field: t("workout.weight", { unit }) })}
              labelHidden
              numeric
              value={weight}
              onChangeText={onWeight}
              keyboardType="decimal-pad"
            />
          </View>
          <View style={styles.field}>
            <TextField
              label={t("workout.setField", { n, field: t("workout.reps") })}
              labelHidden
              numeric
              value={reps}
              onChangeText={onReps}
              keyboardType="number-pad"
            />
          </View>
          <Animated.View style={checkStyle}>
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked: done }}
              accessibilityLabel={done ? t("workout.uncompleteSet", { n }) : t("workout.completeSet", { n })}
              onPress={toggle}
              {...check.handlers}
              style={[
                styles.check,
                {
                  borderRadius: radii.pill,
                  backgroundColor: done ? colors.accent : "transparent",
                  borderColor: check.focused ? colors.focusRing : done ? colors.accent : colors.borderStrong,
                  borderWidth: check.focused ? 3 : 2,
                },
              ]}
            >
              <Ionicons name="checkmark" size={24} color={done ? colors.onAccent : colors.textMuted} />
            </Pressable>
          </Animated.View>
        </View>
      </ReanimatedSwipeable>
      {problem ? (
        <Text style={[typography.caption, { color: colors.danger, marginTop: spacing.xs }]} accessibilityRole="alert">
          {t("workout.invalidSet")}
        </Text>
      ) : null}
    </View>
  );
});

/**
 * Swipe-revealed remove button. Invisible while the row is closed, so it never peeks through the
 * row's rounded corners, and fades in with the swipe.
 */
function RemoveAction({ progress, label, onPress }: { progress: SharedValue<number>; label: string; onPress: () => void }) {
  const { colors, radii, spacing } = useTheme();
  const style = useAnimatedStyle(() => ({ opacity: Math.min(1, progress.value * 1.5) }));
  return (
    <Animated.View style={[style, { marginStart: spacing.sm }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={onPress}
        style={[styles.action, { backgroundColor: colors.danger, borderRadius: radii.md }]}
      >
        <Ionicons name="trash-outline" size={22} color={colors.onDanger} />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center" },
  field: { flex: 1 },
  badge: { width: SET_BADGE_WIDTH, height: SET_BADGE_WIDTH, alignItems: "center", justifyContent: "center" },
  badgeText: { fontWeight: "700", fontVariant: ["tabular-nums"] },
  check: { width: SET_CHECK_WIDTH, height: SET_CHECK_WIDTH, alignItems: "center", justifyContent: "center" },
  action: { width: 72, flex: 1, alignItems: "center", justifyContent: "center" },
});
