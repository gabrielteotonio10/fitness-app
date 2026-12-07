import { useCallback, useState } from "react";

/** Tracks focus so controls can draw the `focusRing` token (keyboard users on web and tablets). */
export function useFocusRing() {
  const [focused, setFocused] = useState(false);
  const onFocus = useCallback(() => setFocused(true), []);
  const onBlur = useCallback(() => setFocused(false), []);
  return { focused, handlers: { onFocus, onBlur } };
}
