export type ToastKind = "info" | "success" | "error";

/** One optional inline action, such as "Undo". The label must already be translated. */
export interface ToastAction {
  label: string;
  onPress: () => void;
}

export interface ToastItem {
  id: number;
  message: string;
  kind: ToastKind;
  action?: ToastAction;
}

export const TOAST_DURATION_MS = 4000;
/** Errors stay longer so people with slower reading or screen readers can act on them (WCAG 2.2.1). */
export const TOAST_ERROR_DURATION_MS = 10000;
/** Toasts with an action (for example Undo) stay longer so the action is reachable in time. */
export const TOAST_ACTION_DURATION_MS = 8000;

export function toastDuration(kind: ToastKind, hasAction = false): number {
  if (kind === "error") return TOAST_ERROR_DURATION_MS;
  return hasAction ? TOAST_ACTION_DURATION_MS : TOAST_DURATION_MS;
}
const MAX_VISIBLE = 3;

type Listener = () => void;

/** Tiny external store for toasts; pure so it can be unit tested without React. */
export function createToastStore() {
  let items: ToastItem[] = [];
  let nextId = 1;
  const listeners = new Set<Listener>();
  const emit = () => listeners.forEach((l) => l());
  const dismiss = (id: number) => {
    const next = items.filter((i) => i.id !== id);
    if (next.length === items.length) return;
    items = next;
    emit();
  };

  return {
    getSnapshot: (): readonly ToastItem[] => items,
    subscribe(listener: Listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    show(message: string, kind: ToastKind = "info", action?: ToastAction): number {
      const id = nextId++;
      const item: ToastItem = action ? { id, message, kind, action } : { id, message, kind };
      // Newest last; drop the oldest beyond the cap so the stack never covers the screen.
      items = [...items, item].slice(-MAX_VISIBLE);
      emit();
      return id;
    },
    /** Runs the toast's action once and dismisses it; unknown or action-less ids do nothing. */
    act(id: number) {
      const item = items.find((i) => i.id === id);
      if (!item?.action) return;
      dismiss(id);
      item.action.onPress();
    },
    dismiss,
  };
}

export const toastStore = createToastStore();
