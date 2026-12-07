import { useColorScheme } from "react-native";
import { colors, radii, spacing, typography, type ThemeName } from "@kinelo/design-tokens";

/** Dark is the default; the system light setting switches to the light theme. */
const THEMES = {
  dark: { name: "dark", colors: colors.dark, spacing, radii, typography },
  light: { name: "light", colors: colors.light, spacing, radii, typography },
} as const satisfies Record<ThemeName, unknown>;

export function useTheme() {
  const scheme = useColorScheme();
  return THEMES[scheme === "light" ? "light" : "dark"];
}
