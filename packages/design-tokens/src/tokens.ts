export interface ColorTheme {
  background: string;
  surface: string;
  surfaceRaised: string;
  border: string;
  /** Boundary of interactive controls: at least 3:1 (WCAG 1.4.11). */
  borderStrong: string;
  /** Keyboard focus indicator: at least 3:1 against every surface (WCAG 2.4.11, 1.4.11). */
  focusRing: string;
  text: string;
  textMuted: string;
  accent: string;
  onAccent: string;
  success: string;
  warning: string;
  danger: string;
  /** Text on a danger-coloured fill: at least 4.5:1. */
  onDanger: string;
  /** Disabled controls: exempt from WCAG contrast but kept legible (3:1) instead of using opacity. */
  disabledBg: string;
  disabledFg: string;
  protein: string;
  carbs: string;
  fat: string;
  water: string;
}

export const colors = {
  dark: {
    background: "#0B0C0F",
    surface: "#14161B",
    surfaceRaised: "#1D2027",
    border: "#2C303A",
    borderStrong: "#6B7280",
    focusRing: "#8AB4FF",
    text: "#F4F5F7",
    textMuted: "#A3A9B6",
    accent: "#3DDC97",
    onAccent: "#04130C",
    success: "#4ADE80",
    warning: "#FBBF24",
    danger: "#FF6B6B",
    onDanger: "#1A0505",
    disabledBg: "#23262E",
    disabledFg: "#8B91A0",
    // Macro series: blue / amber / pink, distinguishable with common colour-vision deficiencies;
    // always paired with a text value, never colour alone.
    protein: "#60A5FA",
    carbs: "#FBBF24",
    fat: "#F472B6",
    water: "#38BDF8",
  },
  light: {
    background: "#F6F7F9",
    surface: "#FFFFFF",
    surfaceRaised: "#EEF0F4",
    border: "#C9CED8",
    borderStrong: "#6B7384",
    focusRing: "#1D4ED8",
    text: "#101217",
    textMuted: "#4A5160",
    accent: "#0B7A4B",
    onAccent: "#FFFFFF",
    success: "#136F36",
    warning: "#7F4D08",
    danger: "#B71C1C",
    onDanger: "#FFFFFF",
    disabledBg: "#E3E6EC",
    disabledFg: "#5F6677",
    protein: "#1D4ED8",
    carbs: "#92400E",
    fat: "#BE185D",
    water: "#0369A1",
  },
} as const satisfies Record<"dark" | "light", ColorTheme>;

export type ThemeName = keyof typeof colors;

/** 8-pt grid with a 4 half-step. */
export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 } as const;
export const radii = { sm: 8, md: 12, lg: 20, pill: 999 } as const;

export const typography = {
  caption: { fontSize: 13, lineHeight: 18, fontWeight: "400" },
  body: { fontSize: 16, lineHeight: 24, fontWeight: "400" },
  title: { fontSize: 22, lineHeight: 28, fontWeight: "700" },
  display: { fontSize: 34, lineHeight: 40, fontWeight: "700" },
  /** Large tabular numerals for weights and macros. */
  numeric: { fontSize: 44, lineHeight: 48, fontWeight: "700", tabularNums: true },
} as const;

export const motion = {
  durationFast: 120,
  durationBase: 220,
  spring: { damping: 18, stiffness: 220, mass: 1 },
} as const;

/** Minimum touch target (Apple HIG 44pt, Material 48dp: use the larger). */
export const minTouchTarget = 48;
