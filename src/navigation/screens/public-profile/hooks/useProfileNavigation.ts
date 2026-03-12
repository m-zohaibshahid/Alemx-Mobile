import { useCallback, useState } from 'react';
import { CommonActions } from '@react-navigation/native';
import type { NavigationProp } from '@react-navigation/native';

interface UseProfileNavigationProps {
  navigation: NavigationProp<any>;
}

export const useProfileNavigation = ({ navigation }: UseProfileNavigationProps) => {
  const [isNavigating, setIsNavigating] = useState<boolean>(false);

  const handleBackToHome = useCallback(() => {
    try {
      console.log('[PublicProfile] handleBackToHome - Resetting to BottomTabs');
      // Get parent navigator (RootStack) to navigate properly
      const parent = navigation.getParent();
      
      if (parent) {
        // Use parent navigator to reset to BottomTabs
        (parent as any).dispatch(
          CommonActions.reset({
            index: 0,
            routes: [
              {
                name: 'BottomTabs',
                state: {
                  index: 0,
                  routes: [
                    {
                      name: 'HomeStack',
                      state: {
                        index: 0,
                        routes: [{ name: 'Home' }]
                      }
                    }
                  ]
                }
              }
            ]
          })
        );
      } else {
        // Fallback: use current navigation to reset
        navigation.dispatch(
          CommonActions.reset({
            index: 0,
            routes: [
              {
                name: 'BottomTabs' as never,
                state: {
                  index: 0,
                  routes: [
                    {
                      name: 'HomeStack' as never,
                      state: {
                        index: 0,
                        routes: [{ name: 'Home' as never }]
                      }
                    }
                  ]
                }
              }
            ]
          })
        );
      }
    } catch (error) {
      console.error('[PublicProfile] Error in handleBackToHome:', error);
      // Last resort: try simple navigation
      try {
        const parent = navigation.getParent();
        if (parent) {
          (parent as any).navigate('BottomTabs');
        } else {
          navigation.navigate('BottomTabs' as never);
        }
      } catch (fallbackError) {
        console.error('[PublicProfile] Fallback navigation also failed:', fallbackError);
      }
    }
  }, [navigation]);

  const handleBack = useCallback(() => {
    // Prevent multiple rapid presses
    if (isNavigating) {
      console.log('[PublicProfile] Navigation already in progress, ignoring back press');
      return;
    }

    setIsNavigating(true);
    
    try {
      // Try to go back first - this should work if there's a previous screen
      if (navigation.canGoBack()) {
        console.log('[PublicProfile] Can go back, calling goBack()');
        navigation.goBack();
        // Reset flag after navigation
        setTimeout(() => {
          setIsNavigating(false);
        }, 300);
        return;
      }
      
      console.log('[PublicProfile] Cannot go back, navigating to BottomTabs');
      // If can't go back, navigate to BottomTabs using reset
      handleBackToHome();
    } catch (error) {
      console.error('[PublicProfile] Navigation error in handleBack:', error);
      // Fallback to reset if all navigation fails
      handleBackToHome();
    } finally {
      // Always reset navigation flag after a delay
      setTimeout(() => {
        setIsNavigating(false);
      }, 500);
    }
  }, [isNavigating, navigation, handleBackToHome]);

  return {
    handleBack,
    handleBackToHome,
    isNavigating
  };
};

