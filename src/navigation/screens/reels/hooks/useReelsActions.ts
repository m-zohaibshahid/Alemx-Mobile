import { useCallback, useRef } from 'react';
import { useNavigation } from '@react-navigation/native';
import TrackPlayer from 'react-native-track-player';
import { useAppToast } from '@app/wallet/common/components/AppToast/useAppToast';
import { addToBookmarksReel, removeFromBookmarksReel } from 'services/reels/add-to-bookmarks';
import { notInterestedeReel } from 'services/reels/add-to-archive';
import { reportReel } from 'services/reels/report-reel';
import { getProfile } from 'services/user';
import useFollow from 'services/user/use-follow';
import useUnfollow from 'services/user/use-unfollow';
import useUser from 'store/user';
import { ReelsData } from 'types/services/reels';
import { useReelsLikeToggle } from './useReelsLikeToggle';

interface CustomError extends Error {
  response?: {
    data?: {
      error?: string;
    };
  };
}

interface UseReelsActionsProps {
  activeItem: ReelsData | null;
  storedReels: ReelsData[];
  setStoredReels: React.Dispatch<React.SetStateAction<ReelsData[]>>;
  setActiveItem: React.Dispatch<React.SetStateAction<ReelsData | null>>;
  setIsVisibleNotice: React.Dispatch<React.SetStateAction<boolean>>;
}

export function useReelsActions({
  activeItem,
  storedReels,
  setStoredReels,
  setActiveItem,
  setIsVisibleNotice
}: UseReelsActionsProps) {
  const { showSuccess, showError } = useAppToast();
  const navigation = useNavigation();
  const user = useUser(state => state.user);
  const setUser = useUser(state => state.setUser);
  const { mutate: follow } = useFollow();
  const { mutate: unfollow } = useUnfollow();

  const followDebounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const pendingFollowActionsRef = useRef<Map<string, { isFollow: boolean; previousState: boolean }>>(
    new Map()
  );
  const bookmarkDebounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const pendingBookmarkActionsRef = useRef<
    Map<string, { isBookmarked: boolean; previousState: boolean }>
  >(new Map());

  // Use advanced like toggle hook with debouncing and rapid tap protection
  const { toggleLike } = useReelsLikeToggle(
    storedReels,
    setStoredReels,
    setActiveItem
  );

  // Execute bookmark actions
  const executeBookmarkActions = useCallback(async () => {
    if (pendingBookmarkActionsRef.current.size === 0) return;

    const actions = Array.from(pendingBookmarkActionsRef.current.entries());
    pendingBookmarkActionsRef.current.clear();

    for (const [reelId, { isBookmarked, previousState }] of actions) {
      if (isBookmarked === previousState) {
        setStoredReels(prevReels =>
          prevReels.map(reel => {
            if (reel.reel_id === reelId) {
              return { ...reel, is_saved: previousState };
            }
            return reel;
          })
        );
        setActiveItem(prev => {
          if (!prev || prev.reel_id !== reelId) return prev;
          return { ...prev, is_saved: previousState };
        });
        continue;
      }

      try {
        if (isBookmarked) {
          await addToBookmarksReel(reelId);
        } else {
          await removeFromBookmarksReel(reelId);
        }
      } catch (error) {
        setStoredReels(prevReels =>
          prevReels.map(reel => {
            if (reel.reel_id === reelId) {
              return { ...reel, is_saved: previousState };
            }
            return reel;
          })
        );
        setActiveItem(prev => {
          if (!prev || prev.reel_id !== reelId) return prev;
          return { ...prev, is_saved: previousState };
        });
        console.error(`Error in bookmark action for reel ${reelId}:`, error);
        showError('Failed to update bookmark');
      }
    }
  }, [setStoredReels, setActiveItem]);

  // Handle bookmark toggle
  const handleAddToBookmarksReel = useCallback(
    (reel_id: string) => {
      if (!reel_id) return;

      const found = storedReels.find(r => r.reel_id === reel_id);
      const isSaved =
        typeof found?.is_saved === 'boolean' ? found.is_saved : !!activeItem?.is_saved;
      const newBookmarkState = !isSaved;

      const existingAction = pendingBookmarkActionsRef.current.get(reel_id);
      const originalState = existingAction?.previousState ?? isSaved;

      pendingBookmarkActionsRef.current.set(reel_id, {
        isBookmarked: newBookmarkState,
        previousState: originalState
      });

      setActiveItem(prev => {
        if (!prev || prev.reel_id !== reel_id) return prev;
        return { ...prev, is_saved: newBookmarkState };
      });

      setStoredReels(prevReels =>
        prevReels.map(reel => {
          if (reel.reel_id === reel_id) {
            return { ...reel, is_saved: newBookmarkState };
          }
          return reel;
        })
      );

      setIsVisibleNotice(true);
      setTimeout(() => {
        setIsVisibleNotice(false);
      }, 2000);

      if (bookmarkDebounceTimerRef.current) {
        clearTimeout(bookmarkDebounceTimerRef.current);
      }

      bookmarkDebounceTimerRef.current = setTimeout(() => {
        executeBookmarkActions();
      }, 500);
    },
    [activeItem, storedReels, executeBookmarkActions, setIsVisibleNotice, setActiveItem, setStoredReels]
  );

  // Execute follow actions
  const executeFollowActions = useCallback(async () => {
    if (pendingFollowActionsRef.current.size === 0) return;

    const actions = Array.from(pendingFollowActionsRef.current.entries());
    pendingFollowActionsRef.current.clear();

    for (const [userId, { isFollow, previousState }] of actions) {
      if (isFollow === previousState) {
        setStoredReels(prevReels =>
          prevReels.map(reel => {
            if (reel.profile.user_id === userId) {
              return {
                ...reel,
                profile: { ...reel.profile, followed: previousState }
              };
            }
            return reel;
          })
        );
        setActiveItem(prev => {
          if (!prev || prev.profile.user_id !== userId) return prev;
          return {
            ...prev,
            profile: { ...prev.profile, followed: previousState }
          };
        });
        continue;
      }

      try {
        const changeFollowFunc = isFollow ? follow : unfollow;
        await new Promise<void>((resolve, reject) => {
          changeFollowFunc(userId, {
            onSuccess: async () => {
              try {
                const res = await getProfile();
                if (res?.success && res?.data) {
                  setUser(res.data);
                }
              } catch (error) {
                console.error('Error updating profile:', error);
              }
              resolve();
            },
            onError: (error: CustomError) => {
              setStoredReels(prevReels =>
                prevReels.map(reel => {
                  if (reel.profile.user_id === userId) {
                    return {
                      ...reel,
                      profile: { ...reel.profile, followed: previousState }
                    };
                  }
                  return reel;
                })
              );
              setActiveItem(prev => {
                if (!prev || prev.profile.user_id !== userId) return prev;
                return {
                  ...prev,
                  profile: { ...prev.profile, followed: previousState }
                };
              });
              console.error('Error in follow/unfollow:', error);
              reject(error);
            }
          });
        });
      } catch (error) {
        console.error(`Error processing follow action for user ${userId}:`, error);
      }
    }
  }, [follow, unfollow, setUser, setStoredReels, setActiveItem]);

  // Handle follow toggle
  const handleFollow = useCallback(() => {
    if (!activeItem?.profile?.user_id) return;

    const userId = activeItem.profile.user_id;
    const isFollowed = activeItem.profile.followed;
    const newFollowState = !isFollowed;

    const existingAction = pendingFollowActionsRef.current.get(userId);
    const originalState = existingAction?.previousState ?? isFollowed;

    pendingFollowActionsRef.current.set(userId, {
      isFollow: newFollowState,
      previousState: originalState
    });

    setActiveItem(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        profile: { ...prev.profile, followed: newFollowState }
      };
    });

    setStoredReels(prevReels => {
      const updatedReels = prevReels.map(reel => {
        if (reel.profile.user_id === userId) {
          return {
            ...reel,
            profile: { ...reel.profile, followed: newFollowState }
          };
        }
        return reel;
      });
      return updatedReels;
    });

    if (followDebounceTimerRef.current) {
      clearTimeout(followDebounceTimerRef.current);
    }

    followDebounceTimerRef.current = setTimeout(() => {
      executeFollowActions();
    }, 500);
  }, [activeItem, executeFollowActions, setActiveItem, setStoredReels]);

  // Handle like toggle - uses advanced hook with debouncing and rapid tap protection
  const handleLikeReelToggle = useCallback(
    (id: string) => {
      toggleLike(id);
    },
    [toggleLike]
  );

  // Handle not interested
  const handleNotInterestedReel = useCallback(
    async (reel_id: string) => {
      if (reel_id) {
        try {
          const response = await notInterestedeReel(reel_id);
          if (response?.success === false) {
            showError('Error while adding to not interested');
          } else {
            setStoredReels(prevReels => prevReels.filter(reel => reel.reel_id !== reel_id));
            showSuccess(`You'll see fewer posts like this`);
          }
        } catch (e) {
          console.error('Error adding to archive: ' + e);
          showError('Failed to archive the reel');
        }
      }
    },
    [setStoredReels]
  );

  // Handle report
  const handleSendReport = useCallback(
    async (reason: string) => {
      if (reason && activeItem?.id) {
        const data = {
          content_type: 'REEL',
          content_id: activeItem?.id,
          report: reason,
          report_category: 'OTHER' // Default category since ReportActionSheet doesn't provide category
        };
        try {
          await reportReel(data);
          showSuccess('Report successfully sent');
          return true;
        } catch (e) {
          showError('Report Failed');
          console.log('Error send report: ' + e);
          return false;
        }
      }
      return false;
    },
    [activeItem]
  );

  // Handle share to story
  const handleFetchShareLinkToStory = useCallback(
    async (reel: ReelsData) => {
      try {
        navigation.goBack();
        setTimeout(() => {
          navigation.navigate('AddStory' as any, {
            reel: reel,
            step: 2
          });
        }, 100);
      } catch (error) {
        console.log('Error fetch share link to story: ' + error);
        showError('Failed to create story link');
      }
    },
    [navigation]
  );

  // Handle share toggle
  const handleShareReelToggle = useCallback(
    (id: string) => {
      setStoredReels(prevReels =>
        prevReels.map(reel => {
          if (reel.reel_id === id) {
            const shareCount = reel.total_shares + 1;
            return { ...reel, total_shares: shareCount };
          }
          return reel;
        })
      );
    },
    [setStoredReels]
  );

  // Handle comments toggle
  const handleCommentsReelToggle = useCallback(
    (id: string, delta: number = 1) => {
      setStoredReels(prevReels =>
        prevReels.map(reel => {
          if (reel.reel_id === id) {
            const commentsCount = Math.max(0, reel.total_comments + delta);
            return { ...reel, total_comments: commentsCount };
          }
          return reel;
        })
      );

      setActiveItem(prev => {
        if (prev && prev.reel_id === id) {
          return {
            ...prev,
            total_comments: Math.max(0, prev.total_comments + delta)
          };
        }
        return prev;
      });
    },
    [setStoredReels, setActiveItem]
  );

  // Cleanup function
  const cleanup = useCallback(() => {
    if (followDebounceTimerRef.current) {
      clearTimeout(followDebounceTimerRef.current);
    }
    if (bookmarkDebounceTimerRef.current) {
      clearTimeout(bookmarkDebounceTimerRef.current);
    }
    if (pendingFollowActionsRef.current.size > 0) {
      executeFollowActions();
    }
    if (pendingBookmarkActionsRef.current.size > 0) {
      executeBookmarkActions();
    }
  }, [executeFollowActions, executeBookmarkActions]);

  return {
    handleFollow,
    handleLikeReelToggle,
    handleAddToBookmarksReel,
    handleNotInterestedReel,
    handleSendReport,
    handleFetchShareLinkToStory,
    handleShareReelToggle,
    handleCommentsReelToggle,
    cleanup,
    followDebounceTimerRef,
    bookmarkDebounceTimerRef,
    pendingFollowActionsRef,
    pendingBookmarkActionsRef
  };
}

