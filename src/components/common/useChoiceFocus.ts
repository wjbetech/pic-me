import { useLayoutEffect, useRef, type MouseEvent } from "react";

// A disabled button loses focus in the browser. After a keyboard choice,
// keep the next attempt in the same group, wrapping past earlier misses.
export function useChoiceFocus() {
  const retry = useRef<HTMLButtonElement | null>(null);
  useLayoutEffect(() => {
    retry.current?.focus();
    retry.current = null;
  });
  return (event: MouseEvent<HTMLButtonElement>) => {
    if (event.detail !== 0) return;
    const current = event.currentTarget;
    if (!current.parentElement) return;
    const buttons = Array.from(
      current.parentElement.querySelectorAll<HTMLButtonElement>(
        "button:enabled",
      ),
    );
    retry.current = buttons[(buttons.indexOf(current) + 1) % buttons.length];
  };
}
