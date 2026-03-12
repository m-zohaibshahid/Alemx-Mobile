import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { trackListener } from 'lib/utils/memory-monitor';


export function useAppState() {
  const [isActive, setIsActive] = useState<boolean | null>(null);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextAppState => {
      setIsActive(nextAppState === 'active');
    });

    // Track listener addition in development
    if (__DEV__) {
      trackListener('appState', 'add');
    }

    // Cleanup listener on unmount to prevent memory leak
    return () => {
      subscription.remove();

      // Track listener removal in development
      if (__DEV__) {
        trackListener('appState', 'remove');
      }
    };
  }, []);

  return isActive;
}
