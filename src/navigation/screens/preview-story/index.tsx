import React, { useEffect, useState, useCallback, useRef, memo } from 'react';
import { useNavigation, useRoute } from '@react-navigation/native';
import { StoriesData } from '../add-story';
import PreviewStory from 'components/preview-story';
import type { RootStackScreenProps } from 'types/navigation';
import type { User } from 'types/base/User';
import { Alert, Dimensions, View, Platform } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  interpolate,
  Extrapolate,
  SharedValue
} from 'react-native-reanimated';
import { likeStory } from 'services/stories/like-story';
import { unlikeStory } from 'services/stories/unlike-story';
import useFeedStories from 'services/stories/get-feed-stories';
import { useOneStory } from 'services/stories/get-one-story';
import { deleteStory } from 'services/stories/delete-story';
import { useAppToast } from '@app/wallet/common/components/AppToast/useAppToast';
import { isVideo } from 'lib/utils/is-video';
import { useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import LoadingModal from 'components/modals/loading';

const { height, width } = Dimensions.get('window');

interface StoryItemProps {
  userStories: StoriesData;
  index: number;
  scrollX: SharedValue<number>;
  currentUserIndex: number;
  currentUserIndexRef: React.MutableRefObject<number>;
  userStoryIndices: Record<number, number>;
  setUserStoryIndices: React.Dispatch<React.SetStateAction<Record<number, number>>>;
  handleLikeStory: (storyIndex: number, userIndex: number) => void;
  onDeletePress: (storyIndex: number, userIndex: number) => void;
  handleStoryEnd: (storyIndex: number, userIndex: number) => void;
  user: User;
  handleClose: () => void;
  customTapLeft: () => void;
  customTapRight: () => void;
}

const StoryItem: React.FC<StoryItemProps> = memo(({
  userStories,
  index,
  scrollX,
  currentUserIndex,
  currentUserIndexRef,
  userStoryIndices,
  setUserStoryIndices,
  handleLikeStory,
  onDeletePress,
  handleStoryEnd,
  user,
  handleClose,
  customTapLeft,
  customTapRight
}) => {
  // ✅ Move hooks BEFORE early return to prevent "Rendered fewer hooks" error
  const animatedStyle = useAnimatedStyle(() => {
    const inputRange = [(index - 1) * width, index * width, (index + 1) * width];
    const rotateY = interpolate(scrollX.value, inputRange, [30, 0, -30], Extrapolate.CLAMP);
    const scale = interpolate(scrollX.value, inputRange, [0.8, 1, 0.8], Extrapolate.CLAMP);
    const opacity = interpolate(scrollX.value, inputRange, [0.5, 1, 0.5], Extrapolate.CLAMP);
    return { transform: [{ perspective: 1000 }, { rotateY: `${rotateY}deg` }, { scale }], opacity };
  });

  const handleStoryIndexChange = useCallback((storyIdx: number) => {
    setUserStoryIndices(prev => ({
      ...prev,
      [currentUserIndex]: storyIdx
    }));

  }, [currentUserIndex, setUserStoryIndices]);

  const handleOnStoryEnd = useCallback((storyIndex: number) => {
    const latestCurrentUserIndex = currentUserIndexRef.current;
    if (index === latestCurrentUserIndex) {
      handleStoryEnd(storyIndex, index);
    }
  }, [index, handleStoryEnd, currentUserIndexRef]);

  // ✅ Early return AFTER all hooks are called
  if (!userStories?.content?.length) {
    return (
      <Animated.View style={[{ width, height, justifyContent: 'center', alignItems: 'center' }, animatedStyle]}>
        <View style={{ width, height }} />
      </Animated.View>
    );
  }

  const route = useRoute<any>();
  const isFromMyProfile = route?.params?.storyIndex !== undefined;
  const initialStoryIdx = userStoryIndices[currentUserIndex] ?? 0;

  const storyMusic = userStories?.story_music;
  let musicUrl = storyMusic?.music_url || '';

  if (musicUrl && !musicUrl.startsWith('http') && !musicUrl.startsWith('file://') && !musicUrl.startsWith('ph://') && !musicUrl.startsWith('assets-library://')) {
    const cleanUrl = musicUrl.startsWith('/') ? musicUrl.substring(1) : musicUrl;
    musicUrl = `https://dpgpxxmt6druy.cloudfront.net/${cleanUrl}`;
  }

  const music: any = musicUrl ? {
    id: storyMusic?.id?.toString() || '0',
    fileCopyUri: '',
    fileSize: 0,
    fileName: 'music.mp3',
    type: 'audio',
    uri: musicUrl,
    height: 0,
    width: 0,
    musicInfo: null
  } : null

  return (
    <Animated.View style={[{ width, height, justifyContent: 'center', alignItems: 'center' }, animatedStyle]}>
      <View style={{ width, height }}>
        <PreviewStory
          stories={userStories}
          initialStoryIndex={Math.min(
            initialStoryIdx,
            userStories.content.length - 1
          )}
          onStoryIndexChange={handleStoryIndexChange}
          setStories={() => { }}
          handleClose={handleClose}
          release
          user={user}
          isActive={index === currentUserIndex}
          music={music}
          setMusic={() => { }}
          customTapLeft={customTapLeft}
          customTapRight={customTapRight}
          preview
          onLikePress={(storyIndex) => handleLikeStory(storyIndex, index)}
          onDeletePress={(storyIndex) => onDeletePress(storyIndex, index)}
          onStoryEnd={handleOnStoryEnd}
        />
      </View>
    </Animated.View>
  );
});

const PreviewStoryScreen = () => {
  const { showSuccess, showError } = useAppToast();
  const navigation = useNavigation<RootStackScreenProps<'BottomTabs'>['navigation']>();
  const route = useRoute<any>();
  const { data: storiesAllDataParam, index: initialIndex = 0, storyId } = route?.params || {};
  const [storiesAllData, setStoriesAllData] = useState<any[]>(storiesAllDataParam || []);
  
  // Use proper hook for fetching single story (enabled only when needed)
  const shouldFetch = !storiesAllDataParam?.length && !!storyId && storiesAllData.length === 0;
  const { data: fetchResult, isLoading: isFetchingOneStory, error: fetchError } = useOneStory(
    shouldFetch ? storyId : undefined
  );


  const initialStoryIndexParam = route?.params?.initialStoryIndex;
  const flatRef = useRef<Animated.FlatList>(null);
  const scrollX = useSharedValue(0);
  const queryClient = useQueryClient();
  const { refetchStories } = useFeedStories();
  const [currentUserIndex, setCurrentUserIndex] = useState(initialIndex);
  // Use ref to track currentUserIndex for callbacks to avoid stale closures
  const currentUserIndexRef = useRef(currentUserIndex);

  // Keep ref in sync with state
  useEffect(() => {
    currentUserIndexRef.current = currentUserIndex;
  }, [currentUserIndex]);

  const [userStoryIndices, setUserStoryIndices] = useState<Record<number, number>>(() => {
    const initialIndices: Record<number, number> = {};
    // If storyIndex is provided, it means we're viewing a specific story from my-profile
    if (route?.params?.storyIndex !== undefined) {
      initialIndices[initialIndex] = 0; // Always start from first content item
    } else if (initialStoryIndexParam !== undefined) {
      // For feed stories, use the clicked story index
      const clickedStoryIndex = initialStoryIndexParam;
      initialIndices[initialIndex] = clickedStoryIndex;
    } else {
    }
    return initialIndices;
  });

  // Handle Fetching Story by ID (e.g., from notifications)
  useEffect(() => {
    if (!fetchResult) return;


    if (fetchResult?.success && fetchResult?.data) {
      const storyItem = fetchResult.data;

      // ✅ Relaxed validation: check if story exists (data is not null)
      // Even if images are missing, we'll let the formatter handle and show placeholders/errors instead of toast
      if (!storyItem) {
        showError('Story not found or unavailable');
        navigation.goBack();
        return;
      }


      const wrappedStory: any = {
        profile: {
          id: storyItem.owner_id || storyItem.user_id || 'unknown',
          user_id: storyItem.owner_user_id || storyItem.user_id || 'unknown',
          username: storyItem.owner_username || 'User',
          nickname: storyItem.owner_nickname || 'User',
          profile_photo: storyItem.owner_profile_photo || null
        },
        stories: [storyItem]
      };

      setStoriesAllData([wrappedStory]);
    } else if (fetchResult?.success === false || fetchError) {
      console.error('❌ [PREVIEW_STORY] Failed to fetch story via hook:', { fetchResult, fetchError });
      showError('Story not found or unavailable');
      navigation.goBack();
    }
  }, [fetchResult, fetchError, storyId]);

  const [users, setUsers] = useState<User[]>([]);
  const [formattedStoriesList, setFormattedStoriesList] = useState<StoriesData[]>([]);
  const initialScrollDone = useRef(false);
  // Store story index mappings for each user
  const storyIndexMappingsRef = useRef<Record<number, Record<number, number>>>({});
  const likeTimersRef = useRef<Record<string, NodeJS.Timeout>>({});
  const likePendingActionsRef = useRef<Record<string, { initialIsLiked: boolean; userIndex: number; storyIndex: number }>>({});
  const deleteInFlight = useRef<Record<string, boolean>>({});
  const storyEndInFlight = useRef<Record<string, number>>({});
  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollX.value = event.contentOffset.x;
    }
  });

  // ---------------------- LIKE HANDLER (Reels/Posts Pattern) ----------------------
  // ⚡ INSTANT UI UPDATE - Icon changes immediately, API call happens in background
  const handleLikeStory = useCallback((storyIndex: number, userIndex: number) => {
    const story = formattedStoriesList[userIndex]?.content[storyIndex];
    if (!story) {
      return;
    }

    // Get story ID for API call - Use integer 'id' instead of UUID 'story_id' as requested
    const storyIdToUse = story.content.id ?? (story.content as any).story_id ?? null;
    const storyId = String(storyIdToUse);

    if (!storyId || storyId === 'null' || storyId === 'undefined') {
  
      return;
    }

    const currentIsLiked = story.isLiked ?? false;
    const newIsLiked = !currentIsLiked; // Simple toggle - INSTANT

    // Clear existing timer if any
    const existingTimer = likeTimersRef.current[storyId];
    if (existingTimer) {
      clearTimeout(existingTimer);
      delete likeTimersRef.current[storyId];
    }

    setFormattedStoriesList(prev => {
      const updated = prev.map((userStories, uIdx) => {
        if (uIdx !== userIndex) return userStories;
        const newContent = (userStories.content || []).map((s, sIdx) => {
          if (sIdx !== storyIndex) return s;
          // Create completely new object with updated like state
          return {
            ...s,
            isLiked: newIsLiked,
            totalLikes: newIsLiked
              ? (s.totalLikes || 0) + 1
              : Math.max(0, (s.totalLikes || 0) - 1)
          };
        });
        return { ...userStories, content: newContent } as StoriesData;
      });
      // Return new array reference
      return [...updated];
    });

    // Store pending action for API call
    likePendingActionsRef.current[storyId] = {
      initialIsLiked: currentIsLiked,
      userIndex,
      storyIndex
    };

    // Schedule debounced API call (runs in background, doesn't block UI)
    const timer = setTimeout(async () => {
      const pendingAction = likePendingActionsRef.current[storyId];
      if (!pendingAction) return;

      const { initialIsLiked, userIndex: pendingUserIndex, storyIndex: pendingStoryIndex } = pendingAction;
      const targetIsLiked = !initialIsLiked; // Opposite of initial state

      try {
      
        const resp = targetIsLiked ? await likeStory(storyId) : await unlikeStory(storyId);

        if (resp?.success) {
          refetchStories();
        } else {
        }
      } catch (err: any) {
        const status = err?.response?.status;
        const data = err?.response?.data;

        // Handle 409 Conflict - means already liked/unliked, treat as success
        if (status === 409) {
          return; // Keep optimistic update
        }

        // For other errors, rollback to previous state
        console.error('❌ [LIKE] API error, rolling back:', { storyId, status, error: data });
        setFormattedStoriesList(prev => {
          return prev.map((userStories, uIdx) => {
            if (uIdx !== pendingUserIndex) return userStories;
            const newContent = (userStories.content || []).map((s, sIdx) => {
              if (sIdx !== pendingStoryIndex) return s;
              return {
                ...s,
                isLiked: initialIsLiked,
                totalLikes: initialIsLiked
                  ? (s.totalLikes || 0) + 1
                  : Math.max(0, (s.totalLikes || 0) - 1)
              };
            });
            return { ...userStories, content: newContent } as StoriesData;
          });
        });
      } finally {
        // Cleanup
        delete likePendingActionsRef.current[storyId];
        delete likeTimersRef.current[storyId];
      }
    }, 500); // 500ms debounce - API call happens after UI update

    likeTimersRef.current[storyId] = timer;
  }, [formattedStoriesList, refetchStories]);
  // --------------DELETE HANDLE------------------
  const handleDeleteStory = async (storyIndex: number, userIndex: number) => {

    const story = formattedStoriesList[userIndex]?.content[storyIndex];
    if (!story) {
      console.error('❌ [DELETE_STORY_HANDLER] Story not found at index:', storyIndex);
      return;
    }

    const storyId =
      String(
        (story.content as any).story_id ??
        story.content.id ??
        ""
      ) || null;


    if (!storyId) {
      console.error('❌ [DELETE_STORY_HANDLER] Story ID is null or empty');
      return;
    }

    // prevent duplicate delete taps
    if (deleteInFlight.current[storyId]) {
      console.warn('⚠️ [DELETE_STORY_HANDLER] Delete already in progress for story:', storyId);
      return;
    }
    deleteInFlight.current[storyId] = true;

    // Save previous state for rollback
    const prevState = JSON.parse(JSON.stringify(formattedStoriesList));

    // 1. Calculate the updated list
    let updatedList = prevState.map((u: any, idx: number) => {
      if (idx !== userIndex) return u;
      return {
        ...u,
        content: u.content.filter((_: any, i: number) => i !== storyIndex),
      };
    });

    let updatedUsers = [...users];
    const userStillHasStories = updatedList[userIndex]?.content?.length > 0;
    
    // If no stories left for this user, remove the user from list
    if (!userStillHasStories) {
      updatedList = updatedList.filter((_: any, idx: number) => idx !== userIndex);
      updatedUsers = updatedUsers.filter((_: any, idx: number) => idx !== userIndex);
    }

    const nextUsersTotal = updatedList.length;

    // 2. Determine where to go next
    const updateUI = () => {
      if (nextUsersTotal === 0) {
        handleClose();
        return;
      }

      let nextUserIdx = userIndex;
      let nextStoryIdx = 0;

      if (userStillHasStories) {
        const userRemaining = updatedList[userIndex].content.length;
        nextUserIdx = userIndex;
        // Move to current index if possible, else the new last index
        nextStoryIdx = Math.min(storyIndex, userRemaining - 1);
      } else {
        // User was removed. New user at this index is the previous userIndex + 1
        // (which is now at userIndex after filter), capped to the new total.
        nextUserIdx = Math.min(userIndex, nextUsersTotal - 1);
        nextStoryIdx = 0;
      }

      // Update states
      setUsers(updatedUsers);
      setFormattedStoriesList(updatedList);
      setCurrentUserIndex(nextUserIdx);
      setUserStoryIndices(prev => ({
        ...prev,
        [nextUserIdx]: nextStoryIdx
      }));

      // Android Scroll Fix
      if (Platform.OS === 'android' && !userStillHasStories) {
        requestAnimationFrame(() => {
          setTimeout(() => {
            try {
              flatRef.current?.scrollToIndex({ index: nextUserIdx, animated: false });
            } catch (e) {}
          }, 50);
        });
      }
    };

    // Perform UI update with a slight delay for smoothness
    setTimeout(() => {
      if (Platform.OS === 'android') {
        requestAnimationFrame(updateUI);
      } else {
        updateUI();
      }
    }, 500);

    // Call API in background
    try {
      const resp = await deleteStory(storyId);
      if (resp?.success) {
        showSuccess("Story successfully deleted");
        // Invalidate all relevant story queries for consistent background refresh
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.feedStories] });
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.getStories] });
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.getCurrentStories] });
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.archiveStories] });

        if (refetchStories) {
          refetchStories();
        }
      } else {
        // Rollback on failure
        setFormattedStoriesList(prevState);
        showError("Failed to delete story");
      }
    } catch (err: any) {
      // Rollback on error
      setFormattedStoriesList(prevState);
      showError("Error deleting story. Please try again.");
    } finally {
      setTimeout(() => {
        deleteInFlight.current[storyId] = false;
      }, 1000);
    }
  };

  // ---------------------- STORY END HANDLER ----------------------
  const handleStoryEnd = (storyIndex: number, userIndex: number) => {
    // Prevent duplicate calls with debouncing (using timestamp)
    const key = `${userIndex}-${storyIndex}`;
    const now = Date.now();
    const lastCallTime = storyEndInFlight.current[key];
    // Reduce debounce time to 300ms to allow faster navigation
    if (lastCallTime && (now - lastCallTime) < 300) {
      return;
    }
    storyEndInFlight.current[key] = now;
    const isFromMyProfile = route?.params?.storyIndex !== undefined;

    if (isFromMyProfile) {
      console.log('✅ [STORY_END] From my-profile - Navigating back');
      // Small delay to ensure story finishes properly
      setTimeout(() => {
        navigation.goBack();
      }, 100);
      return;
    }

    // Original logic for feed stories (multiple users)
    const lastUserIndex = formattedStoriesList.length - 1;
    const currentUserStories = formattedStoriesList[userIndex];

    if (!currentUserStories) {
      return;
    }

    const lastStoryIndexInCurrentUser = currentUserStories.content.length - 1;
 
    // Check if we're at the last story of the last user
    if (userIndex === lastUserIndex && storyIndex >= lastStoryIndexInCurrentUser) {
      if (refetchStories) {
        refetchStories();
      }
      navigation.goBack();
      delete storyEndInFlight.current[key];
    } else if (storyIndex >= lastStoryIndexInCurrentUser) {

      // Last story of current user (but not last user) -> move to next user
      const nextUserIndex = Math.min(userIndex + 1, lastUserIndex);

      setTimeout(() => {
        setUserStoryIndices(prev => {
          const updated = {
            ...prev,
            [nextUserIndex]: 0
          };
          return updated;
        });
        setCurrentUserIndex(nextUserIndex);

        if (flatRef.current) {
          try {
            flatRef.current.scrollToIndex({
              index: nextUserIndex,
              animated: true
            });
          } catch (e) {
            // Retry after a short delay
            setTimeout(() => {
              if (flatRef.current) {
                try {
                  flatRef.current.scrollToIndex({
                    index: nextUserIndex,
                    animated: true
                  });
                  // Retry successful
                } catch (err) {
                  // Ignore retry errors
                }
              }
            }, 100);
          }
        }
      }, 0);

      // Clear the in-flight flag after navigation completes
      setTimeout(() => {
        delete storyEndInFlight.current[key];
      }, 300);
    } else {
      delete storyEndInFlight.current[key];
    }
  };

  // ---------------------- FORMAT STORIES ----------------------
  const formatUserStories = useCallback((profileData: any): StoriesData | null => {
    // Track content index mapping for each original story index
    let currentContentIndex = 0;
    const storyIndexToContentIndex: Record<number, number> = {};

    const allContentItems: any[] = [];

    profileData.stories.forEach((story: any, storyIndex: number) => {
      // Store the starting content index for this story
      storyIndexToContentIndex[storyIndex] = currentContentIndex;

      // Handle reel stories (shared_reel)
      if (story.shared_reel) {
        const reel = story.shared_reel;
        const reelUrl = reel.content_url || reel.cover_url || '';
        const isVideo = reelUrl.toLowerCase().endsWith('.mp4') ||
          reelUrl.toLowerCase().endsWith('.mov') ||
          reelUrl.toLowerCase().endsWith('.avi');

        allContentItems.push({
          content: {
            path: reelUrl,
            uri: reelUrl,
            isRawPhoto: !isVideo,
            height: 1920,
            width: 1080,
            orientation: 'portrait',
            id: story.id,
            story_id: story.story_id,
            fileName: isVideo ? 'reel.mp4' : 'reel.jpg',
            fileSize: 0,
            type: isVideo ? 'video/mp4' : 'image/jpeg'
          },
          text: null, // Reel stories might have text in additional_text field
          type: 'upload',
          totalLikes: story.total_likes || 0,
          totalComments: story.total_comments || 0,
          isLiked: story.is_liked || false,
          location: story.location,
          allow_comments: story.allow_comments ?? true,
          created: story.created,
          music: null,
          is_reel: true, // Mark as reel story
          reel_id: reel.reel_id,
          reel_caption: reel.caption
        });
        currentContentIndex += 1;
      } else if (story.story_images?.length) {
        // Handle regular stories with story_images
        story.story_images.forEach((imageObj: any) => {
          const imageTexts = imageObj.images?.image_texts?.map((t: any) => ({
            text: t.texts?.text || '',
            x: t.texts?.x_align || 0,
            y: t.texts?.y_align || 0
          }));

          const music = story.story_music?.map((m: any) => {
            // Format music URL with CDN prefix if needed
            let musicUrl = m.music_url || '';
            if (musicUrl && !musicUrl.startsWith('http') && !musicUrl.startsWith('file://') && !musicUrl.startsWith('ph://') && !musicUrl.startsWith('assets-library://')) {
              const cleanUrl = musicUrl.startsWith('/') ? musicUrl.substring(1) : musicUrl;
              musicUrl = `https://dpgpxxmt6druy.cloudfront.net/${cleanUrl}`;
            }
            return {
              id: m.id,
              music_url: musicUrl,
              created: m.created,
              status: m.status
            };
          }) || [];

          const imageUrl = imageObj.images?.image_url || '';
          const hasImageExtension = /\.(jpg|jpeg|png|gif|webp|heic|heif)$/i.test(imageUrl);
          const hasVideoExtension = /\.(mp4|mov|avi|mkv|webm|flv|m4v)$/i.test(imageUrl);
          const isVideoByUrl = isVideo(imageUrl);
          const isPhotosStoriesPath = imageUrl.includes('/photos/') && imageUrl.includes('/stories/') && !hasImageExtension && !hasVideoExtension;
          const isVideoContent = hasVideoExtension ||
            (isVideoByUrl && !hasImageExtension && !isPhotosStoriesPath) || // Only trust isVideoByUrl if NOT in /photos/.../stories/ path
            (isPhotosStoriesPath && !hasImageExtension); // For ambiguous paths, assume video

          allContentItems.push({
            content: {
              path: imageUrl,
              uri: imageUrl,
              // For photos: isRawPhoto should be true, for videos: false
              isRawPhoto: !isVideoContent,
              height: 1920,
              width: 1080,
              orientation: 'portrait',
              id: story.id,
              story_id: story.story_id,
              fileName: isVideoContent ? 'video.mp4' : 'image.png',
              fileSize: 0,
              type: isVideoContent ? 'video/mp4' : 'image/jpeg'
            },
            text: imageTexts || null,
            type: 'upload',
            totalLikes: story.total_likes || 0,
            totalComments: story.total_comments || 0,
            isLiked: story.is_liked || false,
            location: story.location,
            allow_comments: story.allow_comments ?? true,
            created: story.created,
            music: music.length ? music : null
          });
          currentContentIndex += 1;
        });
      }
    });

    if (allContentItems.length) {
      return {
        id: allContentItems[0].content.id,
        content: allContentItems,
        file: null,
        date: new Date(),
        // Store the mapping for later use
        _storyIndexMapping: storyIndexToContentIndex
      } as StoriesData & { _storyIndexMapping?: Record<number, number> };
    }
    return null;
  }, []);

  // ---------------------- INITIAL LOAD ----------------------
  useEffect(() => {
    if (!storiesAllData?.length) return;

    const userList: User[] = [];
    const storiesList: StoriesData[] = [];

    storiesAllData.forEach((profileObj: any) => {
      const profile = profileObj.profile;
      if (!profile) return;

      const hasStoryIndexParam = route?.params?.storyIndex !== undefined;
      const isMyProfileFormat = hasStoryIndexParam && profileObj.stories?.[0]?.story_images !== undefined;

      if (isMyProfileFormat) {

        const clickedStoryIndex = route?.params?.storyIndex;
        const storiesToProcess = clickedStoryIndex !== undefined
          ? [profileObj.stories[clickedStoryIndex]].filter(Boolean) // Only the clicked story
          : profileObj.stories; // Fallback: all stories if no index provided




        storiesToProcess.forEach((story: any, storyIdx: number) => {
          if (!story.story_images?.length) return;

          // Convert each story's story_images to content items
          const contentItems = story.story_images.map((imageObj: any) => {
            const imageTexts = imageObj.images?.image_texts?.map((t: any) => ({
              text: t.texts?.text || '',
              x: t.texts?.x_align || 0,
              y: t.texts?.y_align || 0
            }));

            const music = story.story_musics?.map((m: any) => {
              // Format music URL with CDN prefix if needed
              let musicUrl = m.music_url || '';
              if (musicUrl && !musicUrl.startsWith('http') && !musicUrl.startsWith('file://') && !musicUrl.startsWith('ph://') && !musicUrl.startsWith('assets-library://')) {
                const cleanUrl = musicUrl.startsWith('/') ? musicUrl.substring(1) : musicUrl;
                musicUrl = `https://dpgpxxmt6druy.cloudfront.net/${cleanUrl}`;
              }
              return {
                id: m.id,
                music_url: musicUrl,
                created: m.created,
                status: m.status
              };
            }) || [];

            let imageUrl = imageObj.images?.image_url || '';

            // Fix incomplete URLs - add CDN prefix if needed
            if (imageUrl && !imageUrl.startsWith('http') && !imageUrl.startsWith('file://') && !imageUrl.startsWith('ph://') && !imageUrl.startsWith('assets-library://')) {
              const cleanUrl = imageUrl.startsWith('/') ? imageUrl.substring(1) : imageUrl;
              imageUrl = `https://dpgpxxmt6druy.cloudfront.net/${cleanUrl}`;
            }

            const hasImageExtension = /\.(jpg|jpeg|png|gif|webp|heic|heif)$/i.test(imageUrl);
            const hasVideoExtension = /\.(mp4|mov|avi|mkv|webm|flv|m4v)$/i.test(imageUrl);
            const isVideoByUrl = isVideo(imageUrl);
            const isPhotosStoriesPath = imageUrl.includes('/photos/') && imageUrl.includes('/stories/') && !hasImageExtension && !hasVideoExtension;
            const isVideoContent = hasVideoExtension ||
              (isVideoByUrl && !hasImageExtension && !isPhotosStoriesPath) ||
              (isPhotosStoriesPath && !hasImageExtension);

            return {
              content: {
                path: imageUrl,
                uri: imageUrl,
                isRawPhoto: !isVideoContent,
                height: 1920,
                width: 1080,
                orientation: 'portrait',
                id: story.story_id || `${storyIdx}`,
                story_id: story.story_id,
                fileName: isVideoContent ? 'video.mp4' : 'image.png',
                fileSize: 0,
                type: isVideoContent ? 'video/mp4' : 'image/jpeg'
              },
              text: imageTexts || null,
              type: 'upload',
              totalLikes: story.total_likes || 0,
              totalComments: story.total_comments || 0,
              isLiked: story.is_liked || false,
              location: story.location,
              allow_comments: story.allow_comments ?? true,
              created: story.created,
              music: music.length ? music : null
            };
          });

          if (contentItems.length > 0) {
            // Extract music from story (use first music if available)
            const storyMusic = story.story_musics && story.story_musics.length > 0
              ? story.story_musics[0]
              : null;

            // Fix music URL if incomplete
            let musicUrl = storyMusic?.music_url || '';
            if (musicUrl && !musicUrl.startsWith('http') && !musicUrl.startsWith('file://') && !musicUrl.startsWith('ph://') && !musicUrl.startsWith('assets-library://')) {
              const cleanUrl = musicUrl.startsWith('/') ? musicUrl.substring(1) : musicUrl;
              musicUrl = `https://dpgpxxmt6druy.cloudfront.net/${cleanUrl}`;
            }

            // Create separate StoriesData for each story
            const storyData: StoriesData = {
              id: story.story_id || `${storyIdx}`,
              content: contentItems,
              file: null,
              date: story.created ? new Date(story.created) : new Date(),
              story_music: storyMusic ? {
                id: storyMusic.id || 0,
                music_url: musicUrl,
                created: storyMusic.created || new Date().toISOString(),
                status: storyMusic.status || 'active'
              } : undefined
            };

            // Add user only once (for my-profile, user is always the logged-in user)
            if (storyIdx === 0) {
              userList.push({
                id: profile.id,
                user_id: profile.user_id,
                username: profile.username,
                nickname: profile.nickname,
                profile_photo: profile.profile_photo || ''
              } as unknown as User);
            }

            storiesList.push(storyData);
          }
        });
      } else {
        // Feed format: Use existing formatUserStories
        const userStories = formatUserStories(profileObj);
        if (userStories) {
          const userIndex = userList.length;

          // Store the mapping for this user
          const userStoriesWithMapping = userStories as StoriesData & { _storyIndexMapping?: Record<number, number> };
          if (userStoriesWithMapping._storyIndexMapping) {
            storyIndexMappingsRef.current[userIndex] = userStoriesWithMapping._storyIndexMapping;
          }

          // Calculate the content index from the original story index if provided
          let contentIndex = 0;
          if (initialStoryIndexParam !== undefined && userStoriesWithMapping._storyIndexMapping) {
            contentIndex = userStoriesWithMapping._storyIndexMapping[initialStoryIndexParam] ?? 0;
          } else {
          }

          userList.push({
            id: profile.id,
            user_id: profile.user_id,
            username: profile.username,
            nickname: profile.nickname,
            profile_photo: profile.profile_photo || ''
          } as unknown as User);

          storiesList.push(userStories);
        }
      }
    });

    // Update userStoryIndices with calculated content indices if initialStoryIndexParam is provided
    if (initialStoryIndexParam !== undefined && storyIndexMappingsRef.current[initialIndex]) {
      const mapping = storyIndexMappingsRef.current[initialIndex];
      const contentIndex = mapping[initialStoryIndexParam] ?? 0;
      setUserStoryIndices(prev => {
        const updated = { ...prev, [initialIndex]: contentIndex };
        return updated;
      });
    }

    setUsers(userList);
    setFormattedStoriesList(storiesList);
  }, [storiesAllData, formatUserStories, route?.params?.storyIndex, initialStoryIndexParam, initialIndex]);

  // ---------------------- FLATLIST SCROLL ----------------------
  useEffect(() => {
    if (!initialScrollDone.current && formattedStoriesList.length && flatRef.current) {

      const targetIndex = route?.params?.storyIndex !== undefined
        ? route.params.storyIndex
        : initialIndex;


      // Ensure index is within bounds
      const safeIndex = Math.max(0, Math.min(targetIndex, formattedStoriesList.length - 1));

      if (safeIndex >= 0 && safeIndex < formattedStoriesList.length) {
        try {
          flatRef.current.scrollToIndex({ index: safeIndex, animated: false });
          initialScrollDone.current = true;
        } catch (error) {
          console.error('❌ [SCROLL] Error scrolling to index:', error);
          // Fallback: scroll to first item
          if (formattedStoriesList.length > 0) {
            flatRef.current.scrollToIndex({ index: 0, animated: false });
          }
          initialScrollDone.current = true;
        }
      } else {
        console.log('⚠️ [SCROLL] Safe index out of bounds:', safeIndex);
      }
    }
  }, [formattedStoriesList.length, initialIndex, route?.params?.storyIndex]);

  const handleClose = useCallback(() => {
    if (refetchStories) {
      refetchStories();
    }
    navigation.goBack();
  }, [navigation, refetchStories]);

  const handleCustomTapLeft = () => {
    // If from my-profile, allow skip and navigate back
    const isFromMyProfile = route?.params?.storyIndex !== undefined;
    if (isFromMyProfile) {
      navigation.goBack();
      return;
    }

    setCurrentUserIndex((prev: number) => {
      const newIndex = Math.max(prev - 1, 0);
      flatRef.current?.scrollToIndex({ index: newIndex, animated: true });
      return newIndex;
    });
  };

  const handleCustomTapRight = () => {
    // If from my-profile, allow skip and navigate back
    const isFromMyProfile = route?.params?.storyIndex !== undefined;
    if (isFromMyProfile) {
      navigation.goBack();
      return;
    }

    setCurrentUserIndex((prev: number) => {
      // Don't go beyond last user
      if (prev >= users.length - 1) {
        return prev;
      }
      const newIndex = Math.min(prev + 1, users.length - 1);
      flatRef.current?.scrollToIndex({ index: newIndex, animated: true });
      return newIndex;
    });
  };

  const handleScrollEnd = (event: any) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const newUserIndex = Math.round(offsetX / width);
    setCurrentUserIndex(newUserIndex);
  };

  if (isFetchingOneStory) {
    return <LoadingModal />;
  }

  // Don't render if no stories (but navigation is handled in delete handler)
  if (!formattedStoriesList.length) {
    return null;
  }

  return (
    <Animated.FlatList
      ref={flatRef}
      data={formattedStoriesList}
      keyExtractor={(item, index) => index.toString()}
      horizontal
      pagingEnabled
      onScroll={scrollHandler}
      onMomentumScrollEnd={handleScrollEnd}
      scrollEventThrottle={16}
      showsHorizontalScrollIndicator={false}
      initialNumToRender={1}
      maxToRenderPerBatch={2}
      windowSize={3}
      getItemLayout={(data, index) => ({ length: width, offset: width * index, index })}
      decelerationRate="fast"
      renderItem={({ item, index }) => (
        <StoryItem
          userStories={item}
          userStoryIndices={userStoryIndices}
          currentUserIndex={currentUserIndex}
          currentUserIndexRef={currentUserIndexRef}
          setUserStoryIndices={setUserStoryIndices}
          handleLikeStory={handleLikeStory}
          onDeletePress={handleDeleteStory}
          handleStoryEnd={handleStoryEnd}
          index={index}
          scrollX={scrollX}
          user={users[index]}
          handleClose={handleClose}
          customTapLeft={handleCustomTapLeft}
          customTapRight={handleCustomTapRight}
        />
      )}
    />
  );
};

export default PreviewStoryScreen;
