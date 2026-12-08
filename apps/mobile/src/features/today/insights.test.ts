import { describe, expect, it } from "vitest";
import { dailyInsights, type InsightInput } from "./insights";

const base: InsightInput = { hour: 9, foodEntries: 0, kcal: 0, proteinG: 0, waterMl: 0, targets: {}, workoutDone: false };
const kinds = (i: Partial<InsightInput>) => dailyInsights({ ...base, ...i }).map((x) => x.kind);

describe("dailyInsights", () => {
  it("stays silent without data or targets", () => {
    expect(kinds({})).toEqual([]);
  });

  it("nudges to log food only from late morning", () => {
    expect(kinds({ hour: 10 })).toEqual([]);
    expect(kinds({ hour: 12 })).toEqual(["no_food_logged"]);
  });

  it("reports protein close with the grams left, and reached", () => {
    const close = dailyInsights({ ...base, foodEntries: 3, proteinG: 130.2, targets: { proteinG: 160 } });
    expect(close[0]).toEqual({ kind: "protein_close", tone: "nudge", value: 30 });
    expect(kinds({ foodEntries: 3, proteinG: 161, targets: { proteinG: 160 } })).toEqual(["protein_reached"]);
    expect(kinds({ foodEntries: 3, proteinG: 50, targets: { proteinG: 160 } })).toEqual([]);
  });

  it("states the calorie target as reached only within 5 %", () => {
    expect(kinds({ foodEntries: 4, kcal: 2450, targets: { kcal: 2500 } })).toEqual(["calories_reached"]);
    expect(kinds({ foodEntries: 4, kcal: 2000, targets: { kcal: 2500 } })).toEqual([]);
  });

  it("handles water behind in the afternoon and reached", () => {
    const afternoon = dailyInsights({ ...base, hour: 16, foodEntries: 1, waterMl: 500, targets: { waterMl: 2500 } });
    expect(afternoon[0]).toEqual({
      kind: "water_behind",
      tone: "nudge",
      value: 2000,
    });
    expect(kinds({ hour: 10, waterMl: 500, targets: { waterMl: 2500 } })).toEqual([]);
    expect(kinds({ waterMl: 2600, targets: { waterMl: 2500 } })).toEqual(["water_reached"]);
  });

  it("puts a finished workout first and caps the list", () => {
    const all = kinds({ hour: 16, workoutDone: true, foodEntries: 2, proteinG: 200, kcal: 2500, waterMl: 100, targets: { proteinG: 160, kcal: 2500, waterMl: 2500 } });
    expect(all).toEqual(["workout_done", "protein_reached", "calories_reached"]);
  });
});
