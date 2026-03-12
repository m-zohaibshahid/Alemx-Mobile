import { useEffect, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { updateMyPresence, getUsersPresence, type PresenceStatus } from 'services/chat/presence';

/**
 * Hook to manage user presence status
 * Automatically updates presence when app state changes
 */
export function usePresence() {
  const appStateRef = useRef<AppStateStatus>(AppState.currentState);

  useEffect(() => {
    // Set initial presence to online when hook mounts
    updateMyPresence('online').catch((error) => {
      console.log('Failed to set initial presence:', error);
    });

    const subscription = AppState.addEventListener('change', async (nextAppState: AppStateStatus) => {
      const previousState = appStateRef.current;
      appStateRef.current = nextAppState;

      if (previousState.match(/inactive|background/) && nextAppState === 'active') {
        try {
          await updateMyPresence('online');
        } catch (error) {
          console.log('Failed to update presence to online:', error);
        }
      } else if (previousState === 'active' && nextAppState.match(/inactive|background/)) {
        try {
          await updateMyPresence('offline');
        } catch (error) {
          console.log('Failed to update presence to offline:', error);
        }
      }
    });

    return () => {
      subscription.remove();
      // updateMyPresence('offline').catch((error) => {
      //   console.log('Failed to set presence to offline on unmount:', error);
      // });
    };
  }, []);

  /**
   * Manually update presence status
   */
  const updatePresence = async (status: PresenceStatus) => {
    try {
      await updateMyPresence(status);
    } catch (error) {
      console.log(`Failed to update presence to ${status}:`, error);
      throw error;
    }
  };

  /**
   * Get presence for multiple users
   */
  const getPresenceForUsers = async (userIds: string[]) => {
    try {
      const response = await getUsersPresence(userIds);
      return response.presence; // API returns "presence" (array)
    } catch (error) {
      console.log('Failed to get users presence:', error);
      throw error;
    }
  };

  return {
    updatePresence,
    getPresenceForUsers
  };
}

