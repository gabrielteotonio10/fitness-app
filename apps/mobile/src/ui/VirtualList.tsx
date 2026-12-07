import { FlashList, type FlashListProps } from "@shopify/flash-list";

/**
 * Virtualised list used by every long list in the app (history, exercises, foods).
 * Thin wrapper so list defaults live in one place. FlashList v2 measures items itself,
 * so no size estimates are needed. Provide a stable `keyExtractor`.
 */
export function VirtualList<T>(props: FlashListProps<T>) {
  return <FlashList keyboardShouldPersistTaps="handled" {...props} />;
}
