import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { useAppToast } from 'wallet/common/components/AppToast/useAppToast';
import { likePost } from 'services/posts/like-post';
import { unlikePost } from 'services/posts/unlike-post';

type LikeState = {
  isLiked: boolean;
  totalLikes: number;
};

const DEBOUNCE_TIME = 5000; // 5 seconds

export const usePostLikeToggle = (
  postId: number,
  initialState: LikeState
) => {
  const [state, setState] = useState<LikeState>(initialState);
  const { showSuccess, showError } = useAppToast();
  const currentStateRef = useRef<LikeState>(initialState);
  
  useEffect(() => {
    currentStateRef.current = state;
  }, [state]);
  
  const pendingRef = useRef<{
    initialLikedState: boolean;
    initialTotalLikes: number;
    lastTimestamp: number;
    lastAPICallState?: boolean;
  } | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const inFlightRequestRef = useRef<Promise<void> | null>(null);
  const lastKnownServerStateRef = useRef<boolean>(initialState.isLiked);
  useEffect(() => {
    if (!pendingRef.current && !inFlightRequestRef.current) {
      lastKnownServerStateRef.current = initialState.isLiked;
    }
  }, [initialState.isLiked, postId]);

  const clearPending = useCallback(() => {
    pendingRef.current = null;
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    inFlightRequestRef.current = null;
  }, []);

  const finalizeToggle = useCallback(async () => {
    const pending = pendingRef.current;
    if (!pending) {
      console.log('⏭️ [usePostLikeToggle] No pending operation, skipping');
      return;
    }
    if (inFlightRequestRef.current) {
      try {
        await inFlightRequestRef.current;
      } catch {
        // ignore
      }
    }

    try {
      const currentLiked = currentStateRef.current.isLiked;
      const lastKnownServerState = lastKnownServerStateRef.current;
      if (currentLiked === pending.initialLikedState) {
        clearPending();
        return;
      }

      if (lastKnownServerState === currentLiked) {
        console.log('⏭️ [usePostLikeToggle] UI matches server state - no API call needed');
        clearPending();
        return;
      }
      if (pending.lastAPICallState === currentLiked) {
        console.log('⏭️ [usePostLikeToggle] Duplicate API call for same state - skipping');
        clearPending();
        return;
      }
      pending.lastAPICallState = currentLiked;
      console.log(`📡 [usePostLikeToggle] Calling API: ${currentLiked ? 'LIKE' : 'UNLIKE'} for postId: ${postId}`);
      const apiCallPromise = currentLiked
        ? likePost(postId)
        : unlikePost(postId);

      inFlightRequestRef.current = apiCallPromise as Promise<void>;

      await apiCallPromise;
      if (currentLiked) {
        // showSuccess("Post liked successfully");
      } else {
        // showSuccess("Post unliked successfully");
      }
      lastKnownServerStateRef.current = currentLiked;
      clearPending();
    } catch (error: any) {
      const status = error?.response?.status;
      const errorMessage = error?.response?.data?.message || error?.message || 'Something went wrong';
      const currentLiked = currentStateRef.current.isLiked;
      
      console.log('❌ [usePostLikeToggle] Error:', {
        postId,
        status,
        message: errorMessage,
        currentLiked
      });
      
      // Show appropriate error toast
      showError(errorMessage);
      if (status === 409) {
        console.log('⚠️ [usePostLikeToggle] 409 Conflict - Server already in desired state');
        lastKnownServerStateRef.current = currentLiked;
        clearPending();
        return;
      }

      // 404 – ignore and keep UI state
      if (status === 404) {
        console.log('⚠️ [usePostLikeToggle] 404 Not Found - Keeping UI state');
        clearPending();
        return;
      }

      // On other errors, revert to initial state before toggle
      console.log('🔙 [usePostLikeToggle] Reverting to initial state:', {
        initialLikedState: pending.initialLikedState,
        initialTotalLikes: pending.initialTotalLikes
      });
      
      setState({
        isLiked: pending.initialLikedState,
        totalLikes: pending.initialTotalLikes
      });
      clearPending();
    }
  }, [clearPending, postId, showSuccess, showError]);

  const toggleLike = useCallback(() => {
    setState(prev => {
      const newLiked = !prev.isLiked;
      const newTotalLikes = newLiked
        ? prev.totalLikes + 1
        : Math.max(0, prev.totalLikes - 1);

      console.log('🔀 [usePostLikeToggle] State change:', {
        postId,
        previousLiked: prev.isLiked,
        newLiked,
        previousTotalLikes: prev.totalLikes,
        newTotalLikes
      });

      // Track initial state for potential revert - only set on first toggle
      if (!pendingRef.current) {
        pendingRef.current = {
          initialLikedState: prev.isLiked,
          initialTotalLikes: prev.totalLikes,
          lastTimestamp: Date.now()
        };
      } else {
        pendingRef.current.lastTimestamp = Date.now();
      }

      // Reset debounce timer
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      timerRef.current = setTimeout(() => {
        finalizeToggle();
      }, DEBOUNCE_TIME);

      return {
        isLiked: newLiked,
        totalLikes: newTotalLikes
      };
    });
  }, [finalizeToggle, postId]);

  // When app returns to foreground, flush pending toggle if debounce expired
  useEffect(() => {
    const sub = AppState.addEventListener('change', nextState => {
      if (nextState === 'active') {
        const pending = pendingRef.current;
        if (!pending) return;
        const now = Date.now();
        if (now - pending.lastTimestamp >= DEBOUNCE_TIME) {
          finalizeToggle();
        }
      }
    });

    return () => {
      sub.remove();
    };
  }, [finalizeToggle]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      pendingRef.current = null;
      inFlightRequestRef.current = null;
    };
  }, []);

  return {
    state,
    toggleLike
  };
};
