import { useCallback, useRef, useEffect } from 'react';
import { likeReel } from 'services/reels/like-reel';
import { unlikeReel } from 'services/reels/unlike-reel';
import { AppState } from 'react-native';

interface ToggleInfo {
  reelId: string;
  toggles: number; // press count
  initialLikedState: boolean; // State when first toggle happened
  lastTimestamp: number;
  lastAPICallState?: boolean; // Track what state we last called API for
  lastKnownServerState?: boolean; // Track last known server state (after successful API call)
}

const DEBOUNCE_TIME = 3000; // 3 seconds debounce

export const useReelsLikeToggle = (
  storedReels: any[],
  setStoredReels: React.Dispatch<React.SetStateAction<any[]>>,
  setActiveItem?: React.Dispatch<React.SetStateAction<any | null>>
) => {
  // Track pending actions per reel
  const pendingActionsRef = useRef<Map<string, ToggleInfo>>(new Map());
  const timersRef = useRef<Map<string, NodeJS.Timeout>>(new Map());
  const inFlightRequestsRef = useRef<Map<string, Promise<void>>>(new Map());
  const storedReelsRef = useRef(storedReels);
  // Track last known server state per reel (to prevent 409 conflicts)
  const lastKnownServerStateRef = useRef<Map<string, boolean>>(new Map());

  // Keep storedReels ref updated and initialize server state tracking
  useEffect(() => {
    storedReelsRef.current = storedReels;
    
    // Initialize last known server state from current reel states (assume server matches initial state)
    storedReels.forEach(reel => {
      if (!lastKnownServerStateRef.current.has(reel.reel_id)) {
        lastKnownServerStateRef.current.set(reel.reel_id, reel.is_liked);
      }
    });
  }, [storedReels]);

  // Clear pending action after API call
  const clearPendingAction = useCallback((reelId: string) => {
    pendingActionsRef.current.delete(reelId);
    const timer = timersRef.current.get(reelId);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(reelId);
    }
    inFlightRequestsRef.current.delete(reelId);
  }, []);

  // Finalize toggle - make API call (runs in background after debounce)
  const finalizeToggle = useCallback(async (reelId: string) => {
    const info = pendingActionsRef.current.get(reelId);
    if (!info) return;

    // Check if there's already an API call in flight for this reel
    const existingRequest = inFlightRequestsRef.current.get(reelId);
    if (existingRequest) {
      // Wait for existing request to complete before making new one
      try {
        await existingRequest;
      } catch (e) {
        // Ignore errors from previous request
      }
    }

    try {
      // Get current reel state from ref (current UI state is source of truth)
      const reel = storedReelsRef.current.find(r => r.reel_id === reelId);
      if (!reel) {
        clearPendingAction(reelId);
        return;
      }

      // Use CURRENT UI state as source of truth (not calculated from toggle count)
      const currentLikedState = reel.is_liked;
      
      // Get last known server state (initialize if not set)
      let lastKnownServerState = lastKnownServerStateRef.current.get(reelId);
      if (lastKnownServerState === undefined) {
        // First time - assume server state matches initial UI state
        lastKnownServerState = info.initialLikedState;
        lastKnownServerStateRef.current.set(reelId, lastKnownServerState);
      }
      
      // Only make API call if UI state differs from last known server state
      // This prevents 409 conflicts - we only sync when there's an actual change
      if (lastKnownServerState === currentLikedState) {
        // Server already has this state - no need to make API call
        console.log('Skipping API call - server already in state:', currentLikedState, 'for reel:', reelId);
        clearPendingAction(reelId);
        return;
      }

      // Check if we're trying to make the same API call as last time (prevent duplicate calls)
      if (info.lastAPICallState === currentLikedState) {
        // We're already calling API for this state, skip duplicate call
        console.log('Skipping duplicate API call for reel:', reelId, 'state:', currentLikedState);
        clearPendingAction(reelId);
        return;
      }

      // Update last API call state
      info.lastAPICallState = currentLikedState;

      // Create and track the API call promise
      const apiCallPromise = currentLikedState 
        ? likeReel(reelId)
        : unlikeReel(reelId);
      
      inFlightRequestsRef.current.set(reelId, apiCallPromise as Promise<void>);
      
      // Wait for API call
      await apiCallPromise;

      // Update last known server state after successful API call
      lastKnownServerStateRef.current.set(reelId, currentLikedState);

      // Clear pending action on success
      clearPendingAction(reelId);
    } catch (error: any) {
      // Handle 409 Conflict error specifically - treat as success
      if (error?.response?.status === 409) {
        // 409 means server already has the reel in the state we tried to set
        // This is actually SUCCESS - server is already in the correct state
        // Update our tracked server state to match
        const reel = storedReelsRef.current.find(r => r.reel_id === reelId);
        if (reel) {
          lastKnownServerStateRef.current.set(reelId, reel.is_liked);
        }
        // Clear pending action - no error, server is already correct
        clearPendingAction(reelId);
        return;
      }
      
      // Handle 404 Not Found - API issue, keep current UI state
      if (error?.response?.status === 404) {
        // API returned 404 - keep current UI state but clear pending action
        clearPendingAction(reelId);
        return;
      }
      
      // Log other errors
      console.error('Error finalizing toggle for reel:', reelId, error);
      
      // On other errors, revert UI to initial state
      const info = pendingActionsRef.current.get(reelId);
      if (info) {
        setStoredReels(prevReels => {
          const updated = prevReels.map(r => {
            if (r.reel_id !== reelId) return r;
            
            // Revert to initial state
            return {
              ...r,
              is_liked: info.initialLikedState,
              total_likes: info.initialLikedState 
                ? (r.total_likes > 0 ? r.total_likes : 1)
                : Math.max(0, r.total_likes - 1)
            };
          });
          return [...updated];
        });

        // Also revert activeItem if it's the same reel
        if (setActiveItem) {
          setActiveItem((prev: any) => {
            if (!prev || prev.reel_id !== reelId) return prev;
            return {
              ...prev,
              is_liked: info.initialLikedState,
              total_likes: info.initialLikedState 
                ? (prev.total_likes > 0 ? prev.total_likes : 1)
                : Math.max(0, prev.total_likes - 1)
            };
          });
        }
      }
      clearPendingAction(reelId);
    }
  }, [clearPendingAction, setStoredReels, setActiveItem]);

  // Main toggle function - INSTANT STATE CHANGE
  const toggleLike = useCallback((reelId: string) => {
    // Find reel from current ref
    const reel = storedReelsRef.current.find(r => r.reel_id === reelId);
    if (!reel) return;

    const currentLiked = reel.is_liked;
    const newLikedState = !currentLiked; // Simple toggle - INSTANT
    
    // Initialize last known server state if not set (use current state as baseline)
    if (!lastKnownServerStateRef.current.has(reelId)) {
      lastKnownServerStateRef.current.set(reelId, currentLiked);
    }
    
    // Clear existing timer first
    const existingTimer = timersRef.current.get(reelId);
    if (existingTimer) {
      clearTimeout(existingTimer);
      timersRef.current.delete(reelId);
    }

    // ⚡ INSTANT UI UPDATE - Happens immediately without waiting
    // Create new array and new object to ensure React detects the change
    setStoredReels(prevReels => {
      const updated = prevReels.map(r => {
        if (r.reel_id !== reelId) return r;
        
        // Create completely new object with all properties spread
        return {
          ...r,
          is_liked: newLikedState,
          total_likes: newLikedState 
            ? r.total_likes + 1 
            : Math.max(0, r.total_likes - 1)
        };
      });
      // Return new array reference
      return [...updated];
    });

    // Also update activeItem if it's the same reel
    if (setActiveItem) {
      setActiveItem((prev: any) => {
        if (!prev || prev.reel_id !== reelId) return prev;
        return {
          ...prev,
          is_liked: newLikedState,
          total_likes: newLikedState 
            ? prev.total_likes + 1 
            : Math.max(0, prev.total_likes - 1)
        };
      });
    }

    // Track toggle info for API call
    const existing = pendingActionsRef.current.get(reelId);
    const newToggles = existing ? existing.toggles + 1 : 1;
    const initialLikedState = existing?.initialLikedState ?? currentLiked;
    
    // Update toggle info
    const toggleInfo: ToggleInfo = {
      reelId,
      toggles: newToggles,
      initialLikedState,
      lastTimestamp: Date.now()
    };
    
    pendingActionsRef.current.set(reelId, toggleInfo);

    // Schedule debounced API call (runs in background, doesn't block UI)
    const timer = setTimeout(() => {
      finalizeToggle(reelId);
    }, DEBOUNCE_TIME);
    
    timersRef.current.set(reelId, timer);
  }, [finalizeToggle, setStoredReels, setActiveItem]);

  // Process all pending actions when app comes to foreground
  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextAppState => {
      if (nextAppState === 'active') {
        // Process all pending actions when app becomes active
        const now = Date.now();
        pendingActionsRef.current.forEach((info, reelId) => {
          if (now - info.lastTimestamp >= DEBOUNCE_TIME) {
            finalizeToggle(reelId);
          }
        });
      }
    });

    return () => {
      subscription.remove();
    };
  }, [finalizeToggle]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      timersRef.current.forEach(timer => clearTimeout(timer));
      timersRef.current.clear();
      pendingActionsRef.current.clear();
    };
  }, []);

  return {
    toggleLike
  };
};

