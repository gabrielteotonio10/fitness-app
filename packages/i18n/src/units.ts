export type UnitSystem = "metric" | "imperial";

const KG_PER_LB = 0.45359237;
const CM_PER_IN = 2.54;
const ML_PER_FL_OZ = 29.5735295625;

export const kgToLb = (kg: number) => kg / KG_PER_LB;
export const lbToKg = (lb: number) => lb * KG_PER_LB;
export const cmToIn = (cm: number) => cm / CM_PER_IN;
export const inToCm = (inch: number) => inch * CM_PER_IN;
export const kcalToKj = (kcal: number) => kcal * 4.184;
export const kjToKcal = (kj: number) => kj / 4.184;
export const mlToFlOz = (ml: number) => ml / ML_PER_FL_OZ;
export const flOzToMl = (oz: number) => oz * ML_PER_FL_OZ;

/** cm to whole feet and inches; rounding to 12 inches carries into the next foot. */
export function cmToFeetInches(cm: number): { feet: number; inches: number } {
  const total = Math.round(cmToIn(cm));
  return { feet: Math.floor(total / 12), inches: total % 12 };
}

/** Imperial by default only in US, Liberia and Myanmar (CLDR); everyone else metric. */
export function defaultUnitSystem(region: string | undefined): UnitSystem {
  return region && ["US", "LR", "MM"].includes(region.toUpperCase()) ? "imperial" : "metric";
}

export type EnergyUnit = "kcal" | "kj";

export interface UnitPreference {
  system: UnitSystem;
  energy: EnergyUnit;
}

export const DEFAULT_ENERGY_UNIT: EnergyUnit = "kcal";

export function isUnitSystem(value: unknown): value is UnitSystem {
  return value === "metric" || value === "imperial";
}

export function isEnergyUnit(value: unknown): value is EnergyUnit {
  return value === "kcal" || value === "kj";
}

/** Short unit symbol for form labels, e.g. "kg" or "lb"; localised by Intl. */
export function unitSymbol(unit: "kilogram" | "pound" | "centimeter" | "inch" | "foot" | "milliliter" | "fluid-ounce", locale: string): string {
  const parts = new Intl.NumberFormat(locale, { style: "unit", unit, unitDisplay: "short" }).formatToParts(1);
  return parts.find((p) => p.type === "unit")?.value ?? unit;
}

function unitFormat(value: number, unit: string, locale: string, maximumFractionDigits: number): string {
  return new Intl.NumberFormat(locale, { style: "unit", unit, unitDisplay: "short", maximumFractionDigits }).format(value);
}

/** Body mass stored in kg, shown as kg or lb. */
export function formatMass(kg: number, system: UnitSystem, locale: string): string {
  return system === "imperial" ? unitFormat(kgToLb(kg), "pound", locale, 1) : unitFormat(kg, "kilogram", locale, 1);
}

/** Length stored in cm: "180 cm" or "5 ft 11 in" (inches rounded, carrying into feet). */
export function formatHeight(cm: number, system: UnitSystem, locale: string): string {
  if (system === "metric") return unitFormat(cm, "centimeter", locale, 0);
  const { feet, inches } = cmToFeetInches(cm);
  return `${unitFormat(feet, "foot", locale, 0)} ${unitFormat(inches, "inch", locale, 0)}`;
}

/** Volume stored in ml, shown as ml or US fl oz. */
export function formatVolume(ml: number, system: UnitSystem, locale: string): string {
  return system === "imperial" ? unitFormat(mlToFlOz(ml), "fluid-ounce", locale, 0) : unitFormat(ml, "milliliter", locale, 0);
}

/** Energy stored in kcal, shown as "2,000 kcal" or "8,368 kJ". Symbols are universal, not translated. */
export function formatEnergy(kcal: number, unit: EnergyUnit, locale: string): string {
  const value = unit === "kj" ? kcalToKj(kcal) : kcal;
  return `${new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(value)} ${unit === "kj" ? "kJ" : "kcal"}`;
}

/** Converts a typed weight (kg or lb) to kg. */
export function weightInputToKg(value: number, system: UnitSystem): number {
  return system === "imperial" ? lbToKg(value) : value;
}

/** Converts typed height to cm; imperial takes feet and inches (inches may be fractional). */
export function heightInputToCm(system: UnitSystem, metricCm: number, feet: number, inches: number): number {
  return system === "imperial" ? inToCm(feet * 12 + inches) : metricCm;
}

/** Training volume (sum of load x reps) in whole kg or lb: decimals are noise at this scale. */
export function formatTrainingVolume(kg: number, system: UnitSystem, locale: string): string {
  return system === "imperial" ? unitFormat(kgToLb(kg), "pound", locale, 0) : unitFormat(kg, "kilogram", locale, 0);
}

/** Weight unit for a column header ("kg", "lb") and its spoken form ("quilogramas") for screen readers. */
export function massUnitLabel(system: UnitSystem, locale: string, display: "short" | "long" = "short"): string {
  const unit = system === "imperial" ? "pound" : "kilogram";
  if (display === "short") return unitSymbol(unit, locale);
  const parts = new Intl.NumberFormat(locale, { style: "unit", unit, unitDisplay: "long" }).formatToParts(2);
  return parts.filter((p) => p.type === "unit").map((p) => p.value).join("").trim();
}
