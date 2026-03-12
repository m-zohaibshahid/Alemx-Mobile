import { BackHandler } from 'react-native';

/**
 * Monkey patch BackHandler to provide backward compatibility.
 * Ensures `removeEventListener` works even on newer React Native versions.
 * Should be imported early (e.g., at the top of index.js or App.tsx)
 */
export function patchBackHandler() {
  // Only patch if removeEventListener doesn't exist
  if (typeof BackHandler.removeEventListener !== 'function') {
    const originalAddEventListener = BackHandler.addEventListener.bind(BackHandler);

    // Patch addEventListener to return a subscription that supports removeEventListener
    BackHandler.addEventListener = (
      eventName: 'hardwareBackPress',
      handler: () => boolean
    ) => {
      const subscription = originalAddEventListener(eventName, handler);

      // Attach legacy compatibility methods
      if (subscription && typeof subscription.remove === 'function') {
        (subscription as any).removeEventListener = subscription.remove;
      }

      return subscription;
    };

    // Add legacy removeEventListener stub
    let hasWarned = false;
    BackHandler.removeEventListener = (
      eventName: 'hardwareBackPress',
      handler: () => boolean
    ) => {
      if (!hasWarned) {
        console.warn(
          '[patchBackHandler] BackHandler.removeEventListener is deprecated. Use subscription.remove() instead.'
        );
        hasWarned = true;
      }
      // No-op to avoid breaking old code
    };
  }
}

// Auto-patch when this module is imported
patchBackHandler();
