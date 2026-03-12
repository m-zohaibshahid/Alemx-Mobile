import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Dimensions, NativeScrollEvent, NativeSyntheticEvent } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ReelsData } from 'types/services/reels';
import { useFeedReels } from 'services/reels/get-feed-reels';
import { getOneReel } from 'services/reels/get-one-reel';
import useDeeplinkStore from 'store/deeplink';
import type { ReelsStackScreenProps } from 'types/navigation';
import { FEED_REELS_LIMIT } from 'lib/constants/pagination';
import convertToProxyURL from 'react-native-video-cache-control';

interface UseReelsStateProps {
  route: ReelsStackScreenProps<'Reels'>['route'];
}

export function useReelsState({ route }: UseReelsStateProps) {
  const { setIsLoadingDeeplinkReel } = useDeeplinkStore();
  const navigation = useNavigation();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [storedReels, setStoredReels] = useState<ReelsData[]>([]);
  const [activeItem, setActiveItem] = useState<ReelsData | null>(null);
  const [currentVisibleIndex, setCurrentVisibleIndex] = useState(0);
  const [feedType, setFeedType] = useState<'recommended' | 'friends' | 'near_me'>('recommended');
  const [isVideo, setIsVideo] = useState(false);
  const [height, setHeight] = useState(Dimensions.get('window').height || 800);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
    isLoading
  } = useFeedReels(feedType);

  const lastActiveItemRef = useRef<ReelsData | null>(null);

  // Detect if active item is video
  useEffect(() => {
    const url = activeItem?.reel_images?.[0]?.images?.image_url || '';
    const videoExtensions = ['.mp4', '.mov', '.avi', '.MP4', '.mkv'];
    const isVideoFile = videoExtensions.some(ext => url.toLowerCase().endsWith(ext));
    setIsVideo(isVideoFile);
  }, [activeItem]);

  // Handle route params changes
  useEffect(() => {
    if (route.params?.type) {
      // Map 'recommendation' to 'recommended' for state
      const newFeedType = route.params.type === 'recommendation' ? 'recommended' : route.params.type;
      
      // Explicitly check for valid types to satisfy TypeScript and logic
      if (newFeedType === 'recommended' || newFeedType === 'friends' || newFeedType === 'near_me') {
        setFeedType(newFeedType);
      }
      
      setStoredReels([]);
      setActiveItem(null);
      setCurrentVisibleIndex(0);
      refetch();
    }
  }, [route.params?.type, refetch, setStoredReels, setActiveItem, setCurrentVisibleIndex]);

  // Update stored reels from data - preserve optimistic updates
  // Only sync NEW reels from React Query, never overwrite existing ones (to preserve optimistic updates)
  useEffect(() => {
    if (data) {
      const newReels = data.pages.flatMap(page => page.data);
      setStoredReels(prevReels => {
        try {
          // If we already have reels, preserve them completely (including optimistic updates)
          // Only add reels that don't exist yet
          if (prevReels.length > 0) {
            const existingReelIds = new Set(prevReels.map(r => r.reel_id || String(r.id)));
            const uniqueNewReels = newReels.filter(
              newReel => !existingReelIds.has(newReel.reel_id || String(newReel.id))
            );
            
            // Preserve deeplink reel if exists
            const deeplinkReel =
              route.params?.addReelAtTop && route.params?.fromDeeplink
                ? prevReels.find(reel => reel.reel_id === route.params.addReelAtTop)
                : null;

            if (deeplinkReel) {
              const existingReelsWithoutDeeplink = prevReels.filter(
                reel => reel.reel_id !== route.params.addReelAtTop
              );
              return [deeplinkReel, ...uniqueNewReels, ...existingReelsWithoutDeeplink];
            }
            
            // Keep ALL existing reels as-is (preserves optimistic updates) and only add truly new ones
            return [...prevReels, ...uniqueNewReels];
          }
          
          // First load only - initialize with all reels from API
          const deeplinkReel =
            route.params?.addReelAtTop && route.params?.fromDeeplink
              ? prevReels.find(reel => reel.reel_id === route.params.addReelAtTop)
              : null;

          if (deeplinkReel) {
            const existingReelsWithoutDeeplink = prevReels.filter(
              reel => reel.reel_id !== route.params.addReelAtTop
            );
            return [deeplinkReel, ...newReels, ...existingReelsWithoutDeeplink];
          }
          
          return newReels;
        } catch (error) {
          console.error('Error updating storedReels:', error);
          return prevReels;
        }
      });
    }
  }, [data, route.params?.addReelAtTop, route.params?.fromDeeplink]);

  // Handle deeplink reel loading
  useEffect(() => {
    if (route.params?.addReelAtTop && route.params?.fromDeeplink) {
      const targetReelId = route.params.addReelAtTop;

      if (!targetReelId || typeof targetReelId !== 'string') {
        console.error('Invalid addReelAtTop parameter:', targetReelId);
        setIsLoadingDeeplinkReel(false);
        navigation.setParams({
          addReelAtTop: undefined,
          fromDeeplink: undefined
        } as any);
        return;
      }

      const existingReelIndex = storedReels.findIndex(reel => reel.reel_id === targetReelId);

      if (existingReelIndex === -1) {
        const loadSpecificReel = async () => {
          try {
            const response = await getOneReel(targetReelId);
            if (response && response.success && response.data) {
              setStoredReels(prevReels => {
                try {
                  const filteredReels = prevReels.filter(
                    reel => reel.reel_id !== targetReelId
                  );
                  return [response.data, ...filteredReels];
                } catch (error) {
                  console.error('Error updating storedReels:', error);
                  return prevReels;
                }
              });

              setActiveItem(response.data || null);
              setCurrentVisibleIndex(0);
              setIsLoadingDeeplinkReel(false);

              try {
                navigation.setParams({
                  addReelAtTop: undefined,
                  fromDeeplink: undefined
                } as any);
              } catch (error) {
                console.error('Error clearing navigation params:', error);
              }
            } else {
              console.error('Invalid response from getOneReel:', response);
              setIsLoadingDeeplinkReel(false);
              try {
                navigation.setParams({
                  addReelAtTop: undefined,
                  fromDeeplink: undefined
                } as any);
              } catch (error) {
                console.error('Error clearing navigation params:', error);
              }
            }
          } catch (error) {
            console.error('Error loading specific reel:', error);
            setIsLoadingDeeplinkReel(false);
            try {
              navigation.setParams({
                addReelAtTop: undefined,
                fromDeeplink: undefined
              } as any);
            } catch (error) {
              console.error('Error clearing navigation params:', error);
            }
          }
        };

        loadSpecificReel();
      } else {
        try {
          setCurrentVisibleIndex(existingReelIndex);
          setActiveItem(storedReels[existingReelIndex] || null);
          setIsLoadingDeeplinkReel(false);
          navigation.setParams({
            addReelAtTop: undefined,
            fromDeeplink: undefined
          } as any);
        } catch (error) {
          console.error('Error handling existing reel:', error);
          setIsLoadingDeeplinkReel(false);
        }
      }
    }
  }, [
    route.params?.addReelAtTop,
    route.params?.fromDeeplink,
    storedReels,
    navigation,
    setIsLoadingDeeplinkReel
  ]);

  const shouldShowFeedData = useMemo(() => {
    if (route.params?.addReelAtTop && route.params?.fromDeeplink) {
      return false;
    }
    return true;
  }, [route.params?.addReelAtTop, route.params?.fromDeeplink]);

  // Set initial active item
  useEffect(() => {
    if (storedReels.length > 0 && !activeItem && shouldShowFeedData) {
      const firstItem = storedReels[0];
      if (firstItem) {
        setActiveItem(firstItem);
        setCurrentVisibleIndex(0);
      }
    }
  }, [storedReels, activeItem, shouldShowFeedData]);

  // Reset when feed type changes
  useEffect(() => {
    setActiveItem(null);
    setCurrentVisibleIndex(0);
  }, [feedType]);

  // Track last active item
  useEffect(() => {
    if (activeItem) {
      lastActiveItemRef.current = activeItem;
    }
  }, [activeItem]);

  // Handle focus/blur - this is handled in the main component with useFocusEffect

  // reelsData is just storedReels - no need for separate memoization
  // This ensures optimistic updates are immediately reflected
  const reelsData = storedReels;

  const loadMoreReels = useCallback(() => {
    if (!hasNextPage || isFetchingNextPage) return;
    fetchNextPage();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  // Prefetch next page when user reaches the 3rd reel of ANY page
  useEffect(() => {
    // Example with FEED_REELS_LIMIT = 5:
    // page 1 indices: 0..4 → 3rd item index = 2 (0-based)
    // page 2 indices: 5..9 → 3rd item index = 7, and 7 % 5 === 2
    const isThirdOfPage =
      FEED_REELS_LIMIT > 0 &&
      currentIndex >= 0 &&
      currentIndex % FEED_REELS_LIMIT === 7;

    if (isThirdOfPage && hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [currentIndex, hasNextPage, isFetchingNextPage, fetchNextPage]);

  const handleRefresh = useCallback(async () => {
    try {
      setIsRefreshing(true);
      await refetch();
    } catch (error) {
      console.error('[ReelsScreen] Error refreshing:', error);
    } finally {
      setIsRefreshing(false);
    }
  }, [refetch]);
  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      // Just track layout updates if needed
    },
    []
  );

  const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (viewableItems && viewableItems.length > 0) {

      const target = viewableItems.length > 1 
        ? viewableItems[viewableItems.length - 1] // Pick the one further down if multiple
        : viewableItems[0];
      
      if (target && target.item) {
        setActiveItem(target.item);
        if (typeof target.index === 'number') {
          setCurrentIndex(target.index);
          setCurrentVisibleIndex(target.index);
        }
      }
    }
  }).current;

  // Background pre-caching logic
  useEffect(() => {
    if (reelsData.length > 0) {
      // Pre-cache next 3 reels
      const startIndex = currentIndex + 1;
      const endIndex = Math.min(currentIndex + 4, reelsData.length);
      
      for (let i = startIndex; i < endIndex; i++) {
        const reel = reelsData[i];
        const url = reel?.reel_images?.[0]?.images?.image_url;
        if (url && typeof url === 'string') {
          const uri = url.startsWith('/') ? `file://${url}` : url;
          // Trigger proxy cache logic by generating the proxy URL
          convertToProxyURL({ url: uri });
        }
      }
    }
  }, [currentIndex, reelsData]);

  useEffect(() => {
    if (reelsData.length === 0 && !isLoading && !isFetchingNextPage) {
      refetch();
    }
  }, [reelsData.length, isLoading, isFetchingNextPage, refetch]);

  return {
    currentIndex,
    storedReels,
    activeItem,
    currentVisibleIndex,
    feedType,
    isVideo,
    height,
    isRefreshing,
    reelsData,
    isLoading,
    isFetchingNextPage,
    data,
    lastActiveItemRef,
    setCurrentIndex,
    setStoredReels,
    setActiveItem,
    setCurrentVisibleIndex,
    setFeedType,
    setHeight,
    loadMoreReels,
    handleRefresh,
    handleScroll,
    onViewableItemsChanged,
    refetch
  };
}

