import { useColorScheme } from "react-native";
import { colors, radii, spacing, typography, type ThemeName } from "@kinelo/design-tokens";

/** Dark is the default; the system light setting switches to the light theme. */
export function useTheme() {
  const scheme = useColorScheme();
  const name: ThemeName = scheme === "light" ? "light" : "dark";
  return { name, colors: colors[name], spacing, radii, typography };
}
