import { View } from "react-native";
import { router } from "expo-router";
import { t } from "@/i18n";
import { Button } from "@/ui/Button";
import { PlaceholderScreen } from "@/ui/PlaceholderScreen";

export default function Screen() {
  return (
    <View style={{ flex: 1 }}>
      <PlaceholderScreen titleKey="tabs.profile" />
      {__DEV__ ? (
        <View style={{ padding: 16 }}>
          <Button label={t("gallery.open")} variant="secondary" onPress={() => router.push("/gallery")} />
        </View>
      ) : null}
    </View>
  );
}
