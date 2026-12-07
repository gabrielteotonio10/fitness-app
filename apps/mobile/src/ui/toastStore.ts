export type ToastKind = "info" | "success" | "error";

export interface ToastItem {
  id: number;
  message: string;
  kind: ToastKind;
}

export const TOAST_DURATION_MS = 4000;
/** Errors stay longer so people with slower reading or screen readers can act on them (WCAG 2.2.1). */
export const TOAST_ERROR_DURATION_MS = 10000;

export function toastDuration(kind: ToastKind): number {
  return kind === "error" ? TOAST_ERROR_DURATION_MS : TOAST_DURATION_MS;
}
const MAX_VISIBLE = 3;

type Listener = () => void;

/** Tiny external store for toasts; pure so it can be unit tested without React. */
export function createToastStore() {
  let items: ToastItem[] = [];
  let nextId = 1;
  const listeners = new Set<Listener>();
  const emit = () => listeners.forEach((l) => l());

  return {
    getSnapshot: (): readonly ToastItem[] => items,
    subscribe(listener: Listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    show(message: string, kind: ToastKind = "info"): number {
      const id = nextId++;
      // Newest last; drop the oldest beyond the cap so the stack never covers the screen.
      items = [...items, { id, message, kind }].slice(-MAX_VISIBLE);
      emit();
      return id;
    },
    dismiss(id: number) {
      const next = items.filter((i) => i.id !== id);
      if (next.length === items.length) return;
      items = next;
      emit();
    },
  };
}

export const toastStore = createToastStore();
