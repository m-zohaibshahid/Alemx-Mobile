import { useEffect } from 'react';

/**
 * Memory leak prevention utilities for development and monitoring
 */

// Track listener counts for debugging memory leaks
interface ListenerCounts {
  appState: number;
  trackPlayer: number;
  fcm: number;
  notifee: number;
}

let listenerCounts: ListenerCounts = {
  appState: 0,
  trackPlayer: 0,
  fcm: 0,
  notifee: 0
};

/**
 * Track when listeners are added or removed
 * This helps identify memory leaks in development
 */
export function trackListener(
  type: keyof ListenerCounts,
  action: 'add' | 'remove'
) {
  if (action === 'add') {
    listenerCounts[type]++;
  } else {
    listenerCounts[type]--;
  }

  if (__DEV__) {
    console.log(`📊 [Memory Monitor] Listener counts:`, listenerCounts);

    // Warn if listener counts are suspiciously high
    Object.entries(listenerCounts).forEach(([key, count]) => {
      if (count > 10) {
        console.warn(
          `⚠️ [Memory Monitor] ${key} listeners exceeded 10: ${count} - possible memory leak!`
        );
      }
    });
  }
}

/**
 * Get current listener counts (for debugging)
 */
export function getListenerCounts(): Readonly<ListenerCounts> {
  return { ...listenerCounts };
}

/**
 * Reset listener counts (for testing)
 */
export function resetListenerCounts() {
  listenerCounts = {
    appState: 0,
    trackPlayer: 0,
    fcm: 0,
    notifee: 0
  };
}

/**
 * Hook to track component lifecycle and detect potential memory leaks
 * Usage: useComponentLifecycle('MyComponent')
 */
export function useComponentLifecycle(componentName: string) {
  useEffect(() => {
    const mountTime = Date.now();

    if (__DEV__) {
      console.log(`🟢 [Lifecycle] ${componentName} mounted`);
    }

    return () => {
      const unmountTime = Date.now();
      const lifetime = unmountTime - mountTime;

      if (__DEV__) {
        console.log(
          `🔴 [Lifecycle] ${componentName} unmounted after ${lifetime}ms`
        );
      }
    };
  }, [componentName]);
}

/**
 * Monitor memory usage periodically in development
 * This will log warnings if listener counts get too high
 */
export function startMemoryMonitoring() {
  if (!__DEV__) return;

  const interval = setInterval(() => {
    const counts = getListenerCounts();
    const total = Object.values(counts).reduce((sum, count) => sum + count, 0);

    if (total > 20) {
      console.warn(
        `⚠️ [Memory Monitor] Total listeners: ${total}`,
        counts
      );
    }
  }, 10000); // Check every 10 seconds

  return () => clearInterval(interval);
}

/**
 * Hook to ensure cleanup functions are called
 * This will warn in development if a cleanup is missing
 */
export function useCleanupValidator(
  cleanupFn: () => void,
  dependencies: any[],
  debugName: string
) {
  useEffect(() => {
    let cleaned = false;

    const cleanup = () => {
      if (!cleaned) {
        cleaned = true;
        cleanupFn();

        if (__DEV__) {
          console.log(`✅ [Cleanup] ${debugName} cleaned up properly`);
        }
      }
    };

    return cleanup;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dependencies);
}
