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
