import { describe, expect, it, vi } from "vitest";
import { createToastStore, toastDuration, TOAST_ACTION_DURATION_MS, TOAST_DURATION_MS } from "./toastStore";

describe("toast store", () => {
  it("adds toasts with unique ids and notifies subscribers", () => {
    const store = createToastStore();
    const listener = vi.fn();
    store.subscribe(listener);
    const a = store.show("a");
    const b = store.show("b", "error");
    expect(a).not.toBe(b);
    expect(store.getSnapshot().map((t) => t.kind)).toEqual(["info", "error"]);
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it("keeps at most three, dropping the oldest", () => {
    const store = createToastStore();
    ["1", "2", "3", "4"].forEach((m) => store.show(m));
    expect(store.getSnapshot().map((t) => t.message)).toEqual(["2", "3", "4"]);
  });

  it("dismisses by id and ignores unknown ids without notifying", () => {
    const store = createToastStore();
    const id = store.show("x");
    const listener = vi.fn();
    store.subscribe(listener);
    store.dismiss(999);
    expect(listener).not.toHaveBeenCalled();
    store.dismiss(id);
    expect(store.getSnapshot()).toHaveLength(0);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("stops notifying after unsubscribe", () => {
    const store = createToastStore();
    const listener = vi.fn();
    const off = store.subscribe(listener);
    off();
    store.show("x");
    expect(listener).not.toHaveBeenCalled();
  });
});

describe("toast duration", () => {
  it("keeps errors on screen at least 10 s and others at the default", () => {
    expect(toastDuration("error")).toBeGreaterThanOrEqual(10000);
    expect(toastDuration("info")).toBe(TOAST_DURATION_MS);
    expect(toastDuration("success")).toBe(TOAST_DURATION_MS);
  });

  it("runs an action once, dismissing the toast first", () => {
    const store = createToastStore();
    const onPress = vi.fn();
    const id = store.show("Set removed", "info", { label: "Undo", onPress });
    expect(store.getSnapshot()[0]?.action?.label).toBe("Undo");
    store.act(id);
    store.act(id);
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(store.getSnapshot()).toHaveLength(0);
    const plain = store.show("x");
    store.act(plain);
    expect(store.getSnapshot()).toHaveLength(1);
  });

  it("keeps action toasts longer, but never shorter than errors", () => {
    expect(toastDuration("info", true)).toBe(TOAST_ACTION_DURATION_MS);
    expect(TOAST_ACTION_DURATION_MS).toBeGreaterThan(TOAST_DURATION_MS);
    expect(toastDuration("error", true)).toBeGreaterThanOrEqual(TOAST_ACTION_DURATION_MS);
  });
});
