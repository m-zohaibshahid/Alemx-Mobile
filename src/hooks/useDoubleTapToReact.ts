import { useRef, useCallback } from 'react';

const DOUBLE_TAP_DELAY_MS = 280;

/**
 * Returns wrapped onPress and onLongPress that detect double-tap.
 * On double-tap (two taps within DOUBLE_TAP_DELAY_MS): calls onDoubleTap and does not call onPress.
 * On single tap: calls onPress after the delay.
 * On long press: cancels any pending single-tap and calls onLongPress.
 */
export function useDoubleTapToReact(
  onPress: ((event: any) => void) | undefined,
  onLongPress: ((event: any) => void) | undefined,
  onDoubleTap: (() => void) | undefined
) {
  const lastTapTimeRef = useRef(0);
  const pendingSingleTapRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearPending = useCallback(() => {
    if (pendingSingleTapRef.current != null) {
      clearTimeout(pendingSingleTapRef.current);
      pendingSingleTapRef.current = null;
    }
  }, []);

  const handlePress = useCallback(
    (event: any) => {
      clearPending();
      const now = Date.now();
      if (now - lastTapTimeRef.current < DOUBLE_TAP_DELAY_MS && onDoubleTap) {
        lastTapTimeRef.current = 0;
        onDoubleTap();
        return;
      }
      lastTapTimeRef.current = now;
      if (onPress) {
        pendingSingleTapRef.current = setTimeout(() => {
          pendingSingleTapRef.current = null;
          lastTapTimeRef.current = 0;
          onPress(event);
        }, DOUBLE_TAP_DELAY_MS);
      }
    },
    [onPress, onDoubleTap, clearPending]
  );

  const handleLongPress = useCallback(
    (event: any) => {
      clearPending();
      lastTapTimeRef.current = 0;
      onLongPress?.(event);
    },
    [onLongPress, clearPending]
  );

  return { onPress: handlePress, onLongPress: handleLongPress };
}
