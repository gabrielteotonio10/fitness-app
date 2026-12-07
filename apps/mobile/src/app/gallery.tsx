import { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { Stack } from "expo-router";
import { t } from "@/i18n";
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { ListRow } from "@/ui/ListRow";
import { NumericStepper } from "@/ui/NumericStepper";
import { Sheet } from "@/ui/Sheet";
import { VirtualList } from "@/ui/VirtualList";
import { Skeleton, SkeletonGroup } from "@/ui/Skeleton";
import { TextField } from "@/ui/TextField";
import { showToast } from "@/ui/Toast";
import { useTheme } from "@/ui/theme";

export default function Gallery() {
  const { colors, spacing, typography } = useTheme();
  const [name, setName] = useState("");
  const [weight, setWeight] = useState(80);
  const [sheetOpen, setSheetOpen] = useState(false);
  const rows = Array.from({ length: 1000 }, (_, i) => i + 1);
const noop = () => undefined;
  const heading = (key: "buttons" | "field" | "stepper" | "rows" | "loading" | "list" | "toasts" | "sheets") => (
    <Text accessibilityRole="header" style={[typography.title, { color: colors.text }]}>
      {t(`gallery.${key}`)}
    </Text>
  );
  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          title: t("gallery.title"),
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.text,
        }}
      />
      <ScrollView
        style={{ backgroundColor: colors.background }}
        contentContainerStyle={{ padding: spacing.md, gap: spacing.md }}
      >
        <Card>
          {heading("buttons")}
          <Button label={t("gallery.primary")} onPress={noop} />
          <Button label={t("gallery.secondary")} variant="secondary" onPress={noop} />
          <Button label={t("gallery.danger")} variant="danger" onPress={noop} />
          <Button label={t("gallery.disabled")} onPress={noop} disabled />
        </Card>
        <Card>
          {heading("field")}
          <TextField
            label={t("gallery.fieldLabel")}
            value={name}
            onChangeText={setName}
            error={name.length === 0 ? t("gallery.fieldError") : undefined}
          />
        </Card>
        <Card>
          {heading("stepper")}
          <NumericStepper
            label={t("gallery.weight")}
            value={weight}
            onChange={setWeight}
            step={2.5}
            max={500}
            decrementLabel={t("gallery.decrease")}
            incrementLabel={t("gallery.increase")}
          />
        </Card>
        <Card>
          {heading("rows")}
          <ListRow title={t("gallery.rowTitle")} subtitle={t("gallery.rowSub")} value={t("gallery.rowValue")} onPress={noop} />
          <ListRow title={t("gallery.rowTitle")} value={t("gallery.rowValue")} />
        </Card>
        <Card>
          {heading("loading")}
          <SkeletonGroup>
            <Skeleton height={24} width="60%" />
            <Skeleton />
          </SkeletonGroup>
        </Card>
      <Card>
          {heading("list")}
          <View style={{ height: 240 }}>
            <VirtualList
              data={rows}
              keyExtractor={(n) => String(n)}
              renderItem={({ item }) => <ListRow title={t("gallery.listItem", { n: item })} />}
            />
          </View>
        </Card>
        <Card>
          {heading("toasts")}
          <Button label={t("gallery.showToast")} onPress={() => showToast(t("gallery.toastMessage"), "success")} />
        </Card>
        <Card>
          {heading("sheets")}
          <Button label={t("gallery.openSheet")} onPress={() => setSheetOpen(true)} />
        </Card>
        </ScrollView>
        <Sheet visible={sheetOpen} onClose={() => setSheetOpen(false)} title={t("gallery.sheetTitle")}>
          <Text style={[typography.body, { color: colors.text }]}>{t("gallery.sheetBody")}</Text>
          <Button label={t("common.close")} onPress={() => setSheetOpen(false)} />
        </Sheet>
    </>
  );
}
