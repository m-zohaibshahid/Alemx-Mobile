import { useCallback, useState } from 'react';
import type { NavigationProp } from '@react-navigation/native';

interface UseAuthNavigationProps {
  navigation: NavigationProp<any>;
  fallbackScreen?: string; // Optional fallback screen name (default: 'Login')
  logPrefix?: string; // Optional log prefix for debugging (default: 'AuthNavigation')
}

/**
 * Custom hook for handling navigation back functionality in auth screens
 * Provides safe navigation with error handling and prevents multiple rapid presses
 * 
 * @param navigation - React Navigation navigation prop
 * @param fallbackScreen - Screen to navigate to if can't go back (default: 'Login')
 * @param logPrefix - Prefix for console logs (default: 'AuthNavigation')
 * @returns Object with handleBack function and isNavigating state
 */
export const useAuthNavigation = ({ 
  navigation, 
  fallbackScreen = 'Login',
  logPrefix = 'AuthNavigation'
}: UseAuthNavigationProps) => {
  const [isNavigating, setIsNavigating] = useState<boolean>(false);

  const handleBack = useCallback(() => {
    // Prevent multiple rapid presses
    if (isNavigating) {
      console.log(`[${logPrefix}] Navigation already in progress, ignoring back press`);
      return;
    }

    setIsNavigating(true);
    
    try {
      // Try to go back first - this should work if there's a previous screen
      if (navigation.canGoBack()) {
        console.log(`[${logPrefix}] Can go back, calling goBack()`);
        navigation.goBack();
        // Reset flag after navigation
        setTimeout(() => {
          setIsNavigating(false);
        }, 300);
        return;
      }
      
      console.log(`[${logPrefix}] Cannot go back, navigating to ${fallbackScreen}`);
      // If can't go back, navigate to fallback screen (typically Login for auth flow)
      navigation.navigate(fallbackScreen as never);
    } catch (error) {
      console.error(`[${logPrefix}] Navigation error in handleBack:`, error);
      // Fallback: try to navigate to fallback screen
      try {
        navigation.navigate(fallbackScreen as never);
      } catch (fallbackError) {
        console.error(`[${logPrefix}] Fallback navigation also failed:`, fallbackError);
      }
    } finally {
      // Always reset navigation flag after a delay
      setTimeout(() => {
        setIsNavigating(false);
      }, 500);
    }
  }, [isNavigating, navigation, fallbackScreen, logPrefix]);

  return {
    handleBack,
    isNavigating
  };
};

