import { useCallback, useRef } from 'react';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from 'types/navigation';
import { useQueryClient } from '@tanstack/react-query';
import useUser from 'store/user';
import { useAppToast } from '@app/wallet/common/components/AppToast/useAppToast';
import { likeReel } from 'services/reels/like-reel';
import { unlikeReel } from 'services/reels/unlike-reel';
import { reportReel } from 'services/reels/report-reel';
import { deleteReel } from 'services/reels/delete-reel';
import { addToArchiveReel } from 'services/reels/add-to-archive';
import { addToBookmarksReel, removeFromBookmarksReel } from 'services/reels/add-to-bookmarks';
import { Camera } from 'react-native-vision-camera';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import type { ReelsData } from 'types/services/reels';

export const useMyReelsHandlers = (
  storedReels: ReelsData[],
  setStoredReels: React.Dispatch<React.SetStateAction<ReelsData[]>>,
  activeItem: ReelsData | null,
  setActiveItem: React.Dispatch<React.SetStateAction<ReelsData | null>>,
  handlePressOutside: () => void,
  refetch: () => void,
  flashListRef?: React.RefObject<any>,
  height?: number
) => {
  const { showSuccess, showError } = useAppToast();
  const user = useUser(state => state.user);
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const queryClient = useQueryClient();

  // Memoize user_id for performance
  const userId = user?.user_id;
  
  const handleRedirectToProfileUser = useCallback((user_id: string) => {
    if (!user_id) return;
    
    requestAnimationFrame(() => {
      if (userId === user_id) {
        navigation.navigate('MyProfile', {
          screen: 'Profile',
          params: { sentContactEmail: false }
        });
      } else {
        navigation.navigate('PublicProfile', {
          screen: 'Profile',
          params: { id: user_id }
        });
      }
    });
  }, [userId, navigation]);

  // Memoize location for performance
  const location = activeItem?.location;
  
  const handleRedirectToLocation = useCallback(() => {
    if (!location) return;
    
    requestAnimationFrame(() => {
      navigation.navigate('LocationReels', { location });
    });
  }, [location, navigation]);

  const handleLikeReelToggle = useCallback(async (id: string) => {
    if (!id) return;
    
    try {
      // Optimistic update first
      setStoredReels(prevReels =>
        prevReels.map(reel => {
          if (reel.reel_id !== id) return reel;
          
          const isLiked = !reel.is_liked;
          return {
            ...reel,
            is_liked: isLiked,
            total_likes: isLiked ? reel.total_likes + 1 : reel.total_likes - 1
          };
        })
      );

      // Find reel and make API call
      const reel = storedReels.find(r => r.reel_id === id);
      if (!reel) return;

      if (reel.is_liked) {
        await unlikeReel(reel.reel_id);
      } else {
        await likeReel(reel.reel_id);
      }
    } catch (e) {
      // Silent fail - optimistic update already applied
    }
  }, [storedReels, setStoredReels]);

  const handleCommentsReelToggle = useCallback(async (id: string) => {
    if (!id) return;
    
    setStoredReels(prevReels =>
      prevReels.map(reel => 
        reel.reel_id === id 
          ? { ...reel, total_comments: reel.total_comments + 1 }
          : reel
      )
    );
  }, [setStoredReels]);

  const handleShareReelToggle = useCallback(async (id: string) => {
    if (!id) return;
    
    setStoredReels(prevReels =>
      prevReels.map(reel => 
        reel.reel_id === id 
          ? { ...reel, total_shares: reel.total_shares + 1 }
          : reel
      )
    );
  }, [setStoredReels]);

  const handleDeleteReel = useCallback(async (reel_id: string) => {
    if (!reel_id) {
      console.log('❌ Delete reel failed: No reel_id provided');
      return false;
    }
    
    console.log('========================================');
    console.log('🗑️ DELETE REEL TRIGGERED');
    console.log('========================================');
    console.log('Reel ID:', reel_id);
    console.log('Current storedReels count:', storedReels.length);
    console.log('Active item reel_id:', activeItem?.reel_id);
    console.log('Is deleted reel active?', activeItem?.reel_id === reel_id);
    console.log('========================================');
    
    try {
      // ✅ Optimistic update: Immediately remove from UI
      const deletedReelIndex = storedReels.findIndex(reel => reel.reel_id === reel_id);
      const updatedReels = storedReels.filter(reel => reel.reel_id !== reel_id);
      
      console.log('🔄 Optimistic update: Removing reel from UI');
      console.log('Deleted reel index:', deletedReelIndex);
      console.log('Updated reels count:', updatedReels.length);
      
      setStoredReels(updatedReels);
      
      // If deleted reel was active, set next reel as active and scroll to it
      if (activeItem?.reel_id === reel_id) {
        const nextReel = updatedReels.length > 0 
          ? updatedReels[Math.min(deletedReelIndex, updatedReels.length - 1)]
          : updatedReels[0];
        
        if (nextReel) {
          console.log('🔄 Setting next reel as active:', nextReel.reel_id);
          setActiveItem(nextReel);
          
          // Scroll to the next reel if flashListRef is available
          if (flashListRef?.current && updatedReels.length > 0) {
            const nextIndex = Math.min(deletedReelIndex, updatedReels.length - 1);
            setTimeout(() => {
              try {
                flashListRef.current?.scrollToIndex({
                  index: nextIndex,
                  animated: true
                });
                console.log('✅ Scrolled to next reel at index:', nextIndex);
              } catch (scrollError) {
                console.log('⚠️ Scroll error (non-critical):', scrollError);
              }
            }, 100);
          }
        } else {
          console.log('⚠️ No more reels available, setting activeItem to null');
          setActiveItem(null);
        }
      }
      
      // ✅ Make API call
      const response = await deleteReel(reel_id);
      
      console.log('========================================');
      console.log('✅ DELETE REEL API SUCCESS');
      console.log('========================================');
      console.log('API Response:', JSON.stringify(response, null, 2));
      console.log('========================================');
      
      // ✅ Invalidate and refetch queries to ensure data consistency
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.getMyReels] }),
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.getFeedReels] }),
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.archiveReels] })
      ]);
      
      console.log('🔄 Invalidated queries, triggering refetch...');
      
      // ✅ Force refetch active queries
      await Promise.all([
        queryClient.refetchQueries({ 
          queryKey: [QUERY_KEYS.getMyReels],
          type: 'active'
        }),
        queryClient.refetchQueries({ 
          queryKey: [QUERY_KEYS.getFeedReels],
          type: 'active'
        })
      ]);
      
      console.log('✅ Refetch completed');
      
      showSuccess('Reel deleted successfully');
      return true;
    } catch (e: any) {
      console.log('========================================');
      console.log('❌ DELETE REEL API FAILED');
      console.log('========================================');
      console.log('Error:', e);
      console.log('Error Response:', e?.response?.data);
      console.log('Error Status:', e?.response?.status);
      console.log('========================================');
      
      // ❌ Rollback optimistic update on error
      console.log('🔄 Rolling back optimistic update...');
      // Refetch to get correct state
      await refetch();
      
      showError('Failed to delete reel. Please try again.');
      return false;
    }
  }, [storedReels, setStoredReels, activeItem, setActiveItem, flashListRef, queryClient, refetch]);

  const handleAddToArchiveReel = useCallback(async (reel_id: string) => {
    if (!reel_id) return;
    
    try {
      const response = await addToArchiveReel(reel_id);

      if (response?.success === false && response?.error === 'ReelArchived') {
        showError('This reel is already in your archive');
      } else {
        setStoredReels(prevReels =>
          prevReels.filter(reel => reel.reel_id !== reel_id)
        );
        showSuccess('Reel added to archive');
      }

      handlePressOutside();
    } catch (e) {
      showError('Failed to archive the reel');
    }
  }, [setStoredReels, handlePressOutside]);

  // Memoize is_saved for performance
  const isSaved = activeItem?.is_saved;
  
  const handleAddToBookmarksReel = useCallback(async (reel_id: string) => {
    if (!reel_id) return;
    
    try {
      if (isSaved) {
        const response = await removeFromBookmarksReel(reel_id);
        if (response?.success) {
          showSuccess('Reel removed from bookmarks');
          setActiveItem(prev => prev ? { ...prev, is_saved: false } : prev);
        }
      } else {
        const response = await addToBookmarksReel(reel_id);
        if (response?.success || response?.is_saved) {
          showSuccess(response.message || 'Reel saved');
          setActiveItem(prev => prev ? { ...prev, is_saved: true } : prev);
        }
      }

      handlePressOutside();
    } catch (e) {
      showError('Failed to save the reel');
    }
  }, [isSaved, setActiveItem, handlePressOutside]);

  // Memoize activeItem id
  const activeItemId = activeItem?.id;
  
  const handleSendReport = useCallback(async (reason: string) => {
    if (!reason || !activeItemId) return false;
    
    try {
      await reportReel({
        content_type: 'POST',
        content_id: activeItemId,
        report: reason,
        report_category: 'OTHER'
      });
      showSuccess('Report successfully sent');
      return true;
    } catch (e) {
      showError('Report Failed');
      return false;
    }
  }, [activeItemId]);

  const handleNavigateToAddReel = useCallback(async () => {
    console.log('[MyReels] handleNavigateToAddReel called');
    try {
      console.log('[MyReels] Requesting camera permissions...');
      const cameraPermission = await Camera.requestCameraPermission();
      console.log('[MyReels] Camera permission:', cameraPermission);
      
      const microphonePermission = await Camera.requestMicrophonePermission();
      console.log('[MyReels] Microphone permission:', microphonePermission);

      if (cameraPermission === 'denied' || microphonePermission === 'denied') {
        console.log('[MyReels] Permission denied');
        showError('Camera or Microphone permission not granted.');
        return;
      }

      console.log('[MyReels] Permissions granted, navigating...');
      // Defer navigation slightly to avoid conflicts with current animations
      requestAnimationFrame(() => {
        try {
          console.log('[MyReels] Executing navigation.navigate to AddReel...');
          navigation.navigate('AddReel');
          console.log('[MyReels] Navigation call completed');
        } catch (e) {
          console.error('[MyReels] Navigation error:', e);
          showError('Failed to open Add Reel screen.');
        }
      });
    } catch (error) {
      console.error('[MyReels] Permission request error:', error);
      showError('Failed to request permissions.');
    }
  }, [navigation]);

  // Store handlers in refs for stable references
  const handlersRef = useRef({
    handleRedirectToProfileUser,
    handleRedirectToLocation,
    handleLikeReelToggle,
    handleCommentsReelToggle,
    handleShareReelToggle,
    handleDeleteReel,
    handleAddToArchiveReel,
    handleAddToBookmarksReel,
    handleSendReport,
    handleNavigateToAddReel
  });

  handlersRef.current = {
    handleRedirectToProfileUser,
    handleRedirectToLocation,
    handleLikeReelToggle,
    handleCommentsReelToggle,
    handleShareReelToggle,
    handleDeleteReel,
    handleAddToArchiveReel,
    handleAddToBookmarksReel,
    handleSendReport,
    handleNavigateToAddReel
  };

  return handlersRef.current;
};

