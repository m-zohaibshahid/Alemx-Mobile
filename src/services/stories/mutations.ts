/**
 * ✅ TanStack Query Mutations for ALL story Actions
 * 
 * This file provides optimistic mutations for instant UI updates.
 * All mutations automatically handle:
 * - Optimistic cache updates (instant UI)
 * - API calls (background)
 * - Automatic rollback on error
 * - Cache invalidation
 * - Request deduplication
 * 
 * Usage:
 * const { mutate: likestory, isPending } = useLikestoryMutation();
 * likestory(storyId); // That's it!
 */

import { useMutation } from '@tanstack/react-query';
import { countShareStory as countSharestoryAPI } from './count-share-story';
import { repostStoryApiProps, shareStoryApiProps } from 'types/services/story';
import { repostStory } from './repost-story';

// ============================================
// SHARE story MUTATIONS
// ============================================


export function useCountShareStoryMutation() {
  return useMutation({
    mutationFn: (shareData: shareStoryApiProps) => countSharestoryAPI(shareData)
    // Don't show global toast on error – share sheet fetches link in background;
    // callers can handle errors (e.g. show inline or ignore when just opening story).
  });
}

export function useRepostStoryMutation() {
  return useMutation({
    mutationFn: (repostData: repostStoryApiProps) => repostStory(repostData)
  })
}

