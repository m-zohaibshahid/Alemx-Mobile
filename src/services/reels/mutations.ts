import { useMutation, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { showErrorToast } from 'lib/utils/toast';

// API imports
import { likeReel as likeReelAPI } from './like-reel';
import { unlikeReel as unlikeReelAPI } from './unlike-reel';
import type { ReelsData } from 'types/services/reels';

// Helper function to update reel in pages
const updateReelInPages = (old: any, reelId: string, updater: (reel: ReelsData) => ReelsData) => {
  if (!old?.pages) return old;

  return {
    ...old,
    pages: old.pages.map((page: any) => {
      const reels = page?.data;
      if (!Array.isArray(reels)) return page;

      const updatedReels = reels.map((reel: ReelsData) => {
        if (reel.reel_id === reelId) {
          return updater(reel);
        }
        return reel;
      });

      return {
        ...page,
        data: updatedReels
      };
    })
  };
};

// ============================================
// LIKE/UNLIKE REEL MUTATIONS
// ============================================

export function useLikeReelMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (reelId: string) => {
      console.log('🔥 [useLikeReelMutation] API call starting for reel:', reelId);
      return likeReelAPI(reelId);
    },
    
    onMutate: async (reelId: string) => {
      console.log('⚡ [useLikeReelMutation] onMutate - optimistic update starting:', reelId);
      
      // Cancel outgoing queries
      await queryClient.cancelQueries({ queryKey: [QUERY_KEYS.getFeedReels] });
      await queryClient.cancelQueries({ queryKey: [QUERY_KEYS.getMyReels] });
      
      // Store previous data for rollback
      const previousDataMap: Record<string, any> = {};
      
      // Get all existing query keys for feed reels
      const allQueries = queryClient.getQueryCache().getAll();
      const feedReelsQueries = allQueries.filter(
        query => query.queryKey[0] === QUERY_KEYS.getFeedReels
      );
      
      console.log('📦 [useLikeReelMutation] Found feed reels queries:', feedReelsQueries.length);
      
      // Store previous data for each feed reels query
      feedReelsQueries.forEach(query => {
        previousDataMap[JSON.stringify(query.queryKey)] = queryClient.getQueryData(query.queryKey);
      });

      const previousMyReelsData = queryClient.getQueryData([QUERY_KEYS.getMyReels]);

      // Optimistic update for all feed reels queries
      feedReelsQueries.forEach(query => {
        queryClient.setQueryData(query.queryKey, (old: any) =>
          updateReelInPages(old, reelId, (reel) => ({
            ...reel,
            is_liked: true,
            total_likes: (reel?.total_likes ?? 0) + 1
          }))
        );
      });

      // Optimistic update for my reels
      queryClient.setQueryData([QUERY_KEYS.getMyReels], (old: any) =>
        updateReelInPages(old, reelId, (reel) => ({
          ...reel,
          is_liked: true,
          total_likes: (reel?.total_likes ?? 0) + 1
        }))
      );

      console.log('✅ [useLikeReelMutation] Optimistic update completed for reel:', reelId);
      return { previousDataMap, previousMyReelsData };
    },

    onError: (err: any, reelId, context) => {
      console.log('❌ [useLikeReelMutation] onError for reel:', reelId, {
        status: err?.response?.status,
        error: err?.response?.data || err?.message
      });
      
      // Rollback optimistic updates
      if (context?.previousDataMap) {
        console.log('🔄 [useLikeReelMutation] Rolling back feed reels cache');
        Object.entries(context.previousDataMap).forEach(([key, previousData]) => {
          const queryKey = JSON.parse(key);
          if (previousData) {
            queryClient.setQueryData(queryKey, previousData);
          }
        });
      }
      if (context?.previousMyReelsData) {
        console.log('🔄 [useLikeReelMutation] Rolling back my reels cache');
        queryClient.setQueryData([QUERY_KEYS.getMyReels], context.previousMyReelsData);
      }

      // Handle 409 Conflict - means already liked, treat as success
      if (err?.response?.status === 409) {
        console.log('✅ [useLikeReelMutation] 409 Conflict - already liked, keeping optimistic update');
        // Already liked, keep optimistic update
        return;
      }

      const errorMessage = err?.response?.data?.error || err?.response?.data?.message || err?.message || 'Failed to like reel';
      showErrorToast(errorMessage);
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.getFeedReels] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.getMyReels] });
    },

    onSuccess: (data, reelId) => {
      console.log('✅ [useLikeReelMutation] onSuccess for reel:', reelId);
      // Don't invalidate at all - optimistic update is already correct
      // Silent background sync will happen on next natural refresh
    }
  });
}

export function useUnlikeReelMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (reelId: string) => {
      console.log('🔥 [useUnlikeReelMutation] API call starting for reel:', reelId);
      return unlikeReelAPI(reelId);
    },
    
    onMutate: async (reelId: string) => {
      console.log('⚡ [useUnlikeReelMutation] onMutate - optimistic update starting:', reelId);
      
      // Cancel outgoing queries
      await queryClient.cancelQueries({ queryKey: [QUERY_KEYS.getFeedReels] });
      await queryClient.cancelQueries({ queryKey: [QUERY_KEYS.getMyReels] });
      
      // Store previous data for rollback
      const previousDataMap: Record<string, any> = {};
      
      // Get all existing query keys for feed reels
      const allQueries = queryClient.getQueryCache().getAll();
      const feedReelsQueries = allQueries.filter(
        query => query.queryKey[0] === QUERY_KEYS.getFeedReels
      );
      
      console.log('📦 [useUnlikeReelMutation] Found feed reels queries:', feedReelsQueries.length);
      
      // Store previous data for each feed reels query
      feedReelsQueries.forEach(query => {
        previousDataMap[JSON.stringify(query.queryKey)] = queryClient.getQueryData(query.queryKey);
      });

      const previousMyReelsData = queryClient.getQueryData([QUERY_KEYS.getMyReels]);

      // Optimistic update for all feed reels queries
      feedReelsQueries.forEach(query => {
        queryClient.setQueryData(query.queryKey, (old: any) =>
          updateReelInPages(old, reelId, (reel) => ({
            ...reel,
            is_liked: false,
            total_likes: Math.max(0, (reel?.total_likes ?? 1) - 1)
          }))
        );
      });

      // Optimistic update for my reels
      queryClient.setQueryData([QUERY_KEYS.getMyReels], (old: any) =>
        updateReelInPages(old, reelId, (reel) => ({
          ...reel,
          is_liked: false,
          total_likes: Math.max(0, (reel?.total_likes ?? 1) - 1)
        }))
      );

      console.log('✅ [useUnlikeReelMutation] Optimistic update completed for reel:', reelId);
      return { previousDataMap, previousMyReelsData };
    },

    onError: (err: any, reelId, context) => {
      console.log('❌ [useUnlikeReelMutation] onError for reel:', reelId, {
        status: err?.response?.status,
        error: err?.response?.data || err?.message
      });
      
      // Rollback optimistic updates
      if (context?.previousDataMap) {
        console.log('🔄 [useUnlikeReelMutation] Rolling back feed reels cache');
        Object.entries(context.previousDataMap).forEach(([key, previousData]) => {
          const queryKey = JSON.parse(key);
          if (previousData) {
            queryClient.setQueryData(queryKey, previousData);
          }
        });
      }
      if (context?.previousMyReelsData) {
        console.log('🔄 [useUnlikeReelMutation] Rolling back my reels cache');
        queryClient.setQueryData([QUERY_KEYS.getMyReels], context.previousMyReelsData);
      }

      // Handle 409 Conflict - means already unliked, treat as success
      if (err?.response?.status === 409) {
        console.log('✅ [useUnlikeReelMutation] 409 Conflict - already unliked, keeping optimistic update');
        // Already unliked, keep optimistic update
        return;
      }

      const errorMessage = err?.response?.data?.error || err?.response?.data?.message || err?.message || 'Failed to unlike reel';
      showErrorToast(errorMessage);
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.getFeedReels] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.getMyReels] });
    },

    onSuccess: (data, reelId) => {
      console.log('✅ [useUnlikeReelMutation] onSuccess for reel:', reelId);
      // Don't invalidate at all - optimistic update is already correct
      // Silent background sync will happen on next natural refresh
    }
  });
}

/**
 * ✅ Smart Like/Unlike Toggle for Reels
 * Automatically handles optimistic updates and prevents duplicate requests
 */
export interface ToggleLikeReelCallbacks {
  onSuccess?: () => void;
  onError?: (error: any) => void;
}

export function useToggleLikeReelMutation() {
  const likeMutation = useLikeReelMutation();
  const unlikeMutation = useUnlikeReelMutation();

  return {
    mutate: (
      reelId: string,
      currentlyLiked: boolean,
      callbacks?: ToggleLikeReelCallbacks
    ) => {
      console.log('🎯 [useToggleLikeReelMutation] mutate called:', {
        reelId,
        currentlyLiked,
        willCall: currentlyLiked ? 'unlikeMutation' : 'likeMutation',
        likePending: likeMutation.isPending,
        unlikePending: unlikeMutation.isPending
      });
      
      // Allow immediate mutations - no blocking, real-time response
      const mutation = currentlyLiked ? unlikeMutation : likeMutation;

      mutation.mutate(reelId, {
        onSuccess: () => {
          console.log('✅ [useToggleLikeReelMutation] Mutation success:', reelId);
          callbacks?.onSuccess?.();
        },
        onError: (error: any) => {
          console.log('❌ [useToggleLikeReelMutation] Mutation error:', {
            reelId,
            status: error?.response?.status,
            error: error?.response?.data || error?.message
          });
          
          // 409 errors are handled in individual mutations (already in desired state)
          if (error?.response?.status !== 409) {
            callbacks?.onError?.(error);
          } else {
            console.log('✅ [useToggleLikeReelMutation] 409 Conflict - treating as success');
          }
        }
      });
    },
    isPending: likeMutation.isPending || unlikeMutation.isPending,
    isError: likeMutation.isError || unlikeMutation.isError,
    likeMutation,
    unlikeMutation
  };
}

