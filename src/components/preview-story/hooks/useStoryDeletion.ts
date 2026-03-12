import { useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { showUndoToast } from 'lib/utils/toast';
import { useAppToast } from '@app/wallet/common/components/AppToast/useAppToast';
import { deleteStory } from 'services/stories/delete-story';
import { hideStory } from 'services/stories/hide-story';
import { unhideStory } from 'services/stories/unhide-story';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import type { StoriesData } from 'navigation/screens/add-story';
import type { ActiveStoryData } from '../index';

export function useStoryDeletion(
  activeStory: ActiveStoryData | null,
  stories: StoriesData | null,
  currentStoryIndex: number,
  setCurrentStoryIndex: (value: number | ((prev: number) => number)) => void,
  progressAnim: any,
  setVideoDuration: (value: number | null) => void,
  setIsVisibleNotice: (value: boolean) => void,
  setTypeNotice: (value: 'delete' | 'hide' | null) => void,
  setDeleteStoryView: (value: boolean) => void,
  handleCloseMenuSheet: () => void,
  handleClose: () => void,
  onStoryEnd?: (storyIndex: number) => void,
  stopMusic?: () => Promise<void>,
  refetchStories?: () => void
) {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useAppToast();

  const handleDeleteStory = useCallback(async () => {
    try {
      if (activeStory?.content) {
        const storyId = (activeStory?.content?.story_id || activeStory?.content?.id || '') as string;
        console.log('😍😍😍😍😍😍😍😍😍😍🗑️ [DELETE_STORY_HANDLER] Final storyId being sent to API:', storyId);
        const resp = await deleteStory(storyId);

        if (resp?.success) {

          setDeleteStoryView(false);
          setIsVisibleNotice(false);
          setTypeNotice(null);
          showSuccess('Story successfully deleted');
          // Invalidate all story-related queries
          queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.feedStories] });
          queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.archiveStories] });
          console.log("✅ Queries invalidated");

          // Force refetch ALL queries (even if backgrounded) immediately
          console.log("📤 Refetching feedStories query...");
          try {
            await queryClient.refetchQueries({ queryKey: [QUERY_KEYS.feedStories], type: 'all' });
            console.log("✅ feedStories query refetched successfully");
          } catch (err: any) {
            console.log("❌ feedStories refetch error:", err?.message || err);
            console.log("Error details:", JSON.stringify(err, null, 2));
          }

          // Also call refetchStories if available
          if (refetchStories) {
            console.log("📤 Calling refetchStories function...");
            try {
              await refetchStories();
              console.log("✅ refetchStories completed successfully");
            } catch (err: any) {
              console.log("❌ refetchStories error:", err?.message || err);
            }
          }

          // Small delay to ensure data is processed and cached
          await new Promise(resolve => setTimeout(resolve, 300));

          console.log("✅ All queries refetched successfully");
          console.log("==========================================");

          // Delay close to avoid hooks error
          setTimeout(() => {
            handleClose();
          }, 200);
        } else {
          console.log("❌ Delete failed - response not successful");
          showError('Failed to delete story. Please try again.');
        }
      }
    } catch (e: any) {
      console.log("==========================================");
      console.log("❌ DELETE STORY ERROR (useStoryDeletion)");
      console.log("==========================================");
      console.log("Error:", e);
      console.log("Error Message:", e?.message);
      console.log("Error Response:", e?.response?.data);
      console.log("Error Status:", e?.response?.status);
      console.log("==========================================");

      showError('Error deleting story. Please try again.');
    }
  }, [activeStory, currentStoryIndex, stories, setDeleteStoryView, setIsVisibleNotice, setTypeNotice, handleClose, refetchStories, queryClient]);

  const handleHideStory = useCallback(async () => {
    try {
      if (activeStory?.content?.id) {
        await hideStory(activeStory?.content?.id);
        setIsVisibleNotice(false);
        showUndoToast({
          text2: 'Cancel hide story',
          onPress: () => handleUnHideStory(activeStory?.content?.id),
          visibilityTime: 5000
        });
        handleCloseMenuSheet();

        await stopMusic?.();
        if (stories?.content && currentStoryIndex < stories.content.length - 1) {
          setCurrentStoryIndex(prevIndex => prevIndex + 1);
          progressAnim.setValue(0);
          setVideoDuration(null);
        } else {
          progressAnim.setValue(1);
          onStoryEnd?.(currentStoryIndex);
        }
      }
    } catch (e) {
      console.error('Error delete story: ' + JSON.stringify(e, null, 2));
    }
  }, [activeStory, stories, currentStoryIndex, setIsVisibleNotice, handleCloseMenuSheet, stopMusic, setCurrentStoryIndex, progressAnim, setVideoDuration, onStoryEnd]);

  const handleUnHideStory = useCallback(async (id: number) => {
    try {
      if (activeStory?.content?.id) {
        await unhideStory(activeStory?.content?.id);
        setIsVisibleNotice(false);
        showSuccess('Story successfully opened');
      }
    } catch (e) {
      console.error('Error delete story: ' + JSON.stringify(e, null, 2));
    }
  }, [activeStory, setIsVisibleNotice]);

  return {
    handleDeleteStory,
    handleHideStory,
    handleUnHideStory
  };
}


