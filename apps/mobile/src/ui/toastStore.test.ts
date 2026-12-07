import { describe, expect, it, vi } from "vitest";
import { createToastStore, toastDuration, TOAST_DURATION_MS } from "./toastStore";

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
});
