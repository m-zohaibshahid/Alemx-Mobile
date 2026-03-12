import { BackHandler, NativeEventSubscription } from 'react-native';

/**
 * BackHandler compatibility wrapper for React Native 0.80+
 * Provides backward compatibility for the old removeEventListener method
 */
export class BackHandlerCompat {
  private static subscriptions: Map<string, NativeEventSubscription> = new Map();

  /**
   * Add event listener with backward compatibility
   */
  static addEventListener(
    eventName: 'hardwareBackPress',
    handler: () => boolean
  ): NativeEventSubscription & { removeEventListener: () => void } {
    const subscription = BackHandler.addEventListener(eventName, handler);
    
    // Add backward compatibility method
    const compatSubscription = subscription as NativeEventSubscription & { 
      removeEventListener: () => void 
    };
    
    compatSubscription.removeEventListener = () => {
      subscription.remove();
    };

    return compatSubscription;
  }

  /**
   * Remove event listener (deprecated – use subscription.remove() instead)
   */
  static removeEventListener(
    _eventName: 'hardwareBackPress',
    _handler: () => boolean
  ): void {
  }

  /**
   * Exit the app
   */
  static exitApp(): void {
    BackHandler.exitApp();
  }
}

export default BackHandlerCompat;