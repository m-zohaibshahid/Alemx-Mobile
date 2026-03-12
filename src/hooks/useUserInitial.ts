import { useState, useEffect } from 'react';
import { getProfileForChat } from 'services/user/get-profile-for-chat';

// Simple in-memory cache for user info
const userCache = new Map<string, { username: string; timestamp: number }>();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

/**
 * Hook to get user initial (first letter of username) from user ID
 * Caches results to avoid repeated API calls
 */
export function useUserInitial(userId: string | null | undefined): string {
  const [initial, setInitial] = useState<string>('?');

  useEffect(() => {
    if (!userId) {
      setInitial('?');
      return;
    }

    // Check cache first
    const cached = userCache.get(userId);
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      setInitial(cached.username[0]?.toUpperCase() || '?');
      return;
    }

    // Fetch user info
    let isMounted = true;
    getProfileForChat({ id: userId, save: false })
      .then((response) => {
        if (!isMounted) return;
        
        if (response.success && response.data) {
          const username = response.data.username || response.data.nickname || '';
          const initial = username[0]?.toUpperCase() || userId[0]?.toUpperCase() || '?';
          
          // Cache the result
          userCache.set(userId, {
            username: username || userId,
            timestamp: Date.now()
          });
          
          setInitial(initial);
        } else {
          // Fallback to user ID first character
          setInitial(userId[0]?.toUpperCase() || '?');
        }
      })
      .catch((error) => {
        if (!isMounted) return;
        console.log(`Failed to fetch user info for ${userId}:`, error);
        // Fallback to user ID first character
        setInitial(userId[0]?.toUpperCase() || '?');
      });

    return () => {
      isMounted = false;
    };
  }, [userId]);

  return initial;
}

