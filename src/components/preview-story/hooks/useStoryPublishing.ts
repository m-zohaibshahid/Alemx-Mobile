import { useCallback } from 'react';
import { useNavigation, CommonActions } from '@react-navigation/native';
import { fetchShareReelLinkToStory } from 'services/reels/fetch-share-link';
import type { StoriesData } from 'navigation/screens/add-story';
import { useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from 'lib/constants/query-keys';

export function useStoryPublishing(
  stories: StoriesData | null,
  reel: any,
  createStory?: () => void,
  refetchStories?: () => void,
  stopMusic?: () => Promise<void>,
  setIsLoading?: (value: boolean) => void,
  setUploadProgress?: (value: number | ((prev: number) => number)) => void,
  setUploadMessage?: (value: string) => void
) {
  const navigation = useNavigation();
  const queryClient = useQueryClient();

  const handlePressPublish = useCallback(async () => {
    await stopMusic?.();

    // if (reel) {
    //   setUploadProgress?.(0);
    //   setUploadMessage?.('Publishing reel to story...');
    //   let currentProgress = 0;
    //   const progressInterval = setInterval(() => {
    //     if (currentProgress >= 90) {
    //       clearInterval(progressInterval);
    //       setUploadProgress?.(90);
    //       return;
    //     }
    //     currentProgress += 10;
    //     setUploadProgress?.(currentProgress);
    //   }, 200);

    //   try {
    //     const res = await fetchShareReelLinkToStory({
    //       reel_id: reel.reel_id,
    //       x_coordinate:
    //         Number(stories?.content?.[0]?.text?.[0]?.x) ||
    //         Number(reel?.reel_images?.[0]?.texts?.[0]?.x_align) || 0,
    //       y_coordinate:
    //         Number(stories?.content?.[0]?.text?.[0]?.y) ||
    //         Number(reel?.reel_images?.[0]?.texts?.[0]?.y_align) || 0,
    //       additional_text:
    //         stories?.content?.[0]?.text?.[0]?.text ||
    //         reel?.reel_images?.[0]?.texts?.[0]?.text || ''
    //     });

    //     clearInterval(progressInterval);
    //     setUploadProgress?.(100);
    //     setUploadMessage?.('Story published successfully!');

    //     if (res && res.data) {
    //       queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.feedStories] });
    //       queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.getStories] });
    //       queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.getCurrentStories] });

    //       // Force refetch ALL queries (even if backgrounded) immediately - same as posts
    //       await queryClient.refetchQueries({ queryKey: [QUERY_KEYS.feedStories], type: 'all' });
    //       await queryClient.refetchQueries({ queryKey: [QUERY_KEYS.getStories], type: 'all' });
    //       await queryClient.refetchQueries({ queryKey: [QUERY_KEYS.getCurrentStories], type: 'all' });

    //       // Also call refetchStories if available
    //       if (refetchStories) {
    //         await refetchStories();
    //       }
    //       // Reset stack so back never returns to publish/add-story screens
    //       navigation.dispatch(
    //         CommonActions.reset({
    //           index: 0,
    //           routes: [
    //             {
    //               name: 'BottomTabs',
    //               params: { screen: 'HomeStack', params: { screen: 'Home' } }
    //             }
    //           ]
    //         })
    //       );

    //       // Small delay to ensure data is processed and cached (same as posts)
    //       await new Promise(resolve => setTimeout(resolve, 300));
    //     }
    //   } catch (error: any) {
    //     clearInterval(progressInterval);
    //     setUploadProgress?.(0);
    //     console.log(error);
    //   }
    // }

    if (createStory && !(stories as any)?.is_reel) {
      createStory();
    } else if ((stories as any)?.is_reel) {
      try {
        const res = await fetchShareReelLinkToStory({
          reel_id: stories?.id || '',
          x_coordinate: Number(stories?.content?.[0]?.text?.[0]?.x) || 0,
          y_coordinate: Number(stories?.content?.[0]?.text?.[0]?.y) || 0,
          additional_text: stories?.content?.[0]?.text?.[0]?.text || ''
        });

        if (res && res.data) {
          // showSuccessToast('Your reel has been added to stories.');

          // Immediately invalidate all story queries
          queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.feedStories] });
          queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.getStories] });
          queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.getCurrentStories] });

          // // Force refetch ALL queries (even if backgrounded) immediately - same as posts
          await queryClient.refetchQueries({ queryKey: [QUERY_KEYS.feedStories], type: 'all' });
          await queryClient.refetchQueries({ queryKey: [QUERY_KEYS.getStories], type: 'all' });
          await queryClient.refetchQueries({ queryKey: [QUERY_KEYS.getCurrentStories], type: 'all' });

          // Also call refetchStories if available
          if (refetchStories) {
            await refetchStories();
          }
          // Reset stack so back never returns to publish/add-story screens
          navigation.dispatch(
            CommonActions.reset({
              index: 0,
              routes: [
                {
                  name: 'BottomTabs',
                  params: { screen: 'HomeStack', params: { screen: 'Home' } }
                }
              ]
            })
          );

          // Small delay to ensure data is processed and cached (same as posts)
          await new Promise(resolve => setTimeout(resolve, 300));
        }
      } catch (error: any) {
        setIsLoading?.(false);
      }
    }
  }, [reel, stories, createStory, refetchStories, stopMusic, setIsLoading, setUploadProgress, setUploadMessage, navigation, queryClient]);

  return {
    handlePressPublish
  };
}


