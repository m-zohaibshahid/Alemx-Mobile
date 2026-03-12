import React, { useCallback, useContext, useMemo } from 'react';
import { useMutation } from '@tanstack/react-query';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from 'types/navigation';
import { AppToastContext } from 'wallet/common/components/AppToast/context';
import useStarredUsers from 'services/user/get-starred-users';
import { addStarUser } from 'services/user/assign-starred-user';
import { deleteStarUser } from 'services/user/delete-star-user';
import { addToBookmarkUser, removeFromBookmarkUser } from 'services/user/bookmark-user';
import { addUserToSelectedFriendList, removeUserFromSelectedFriendList } from 'services/user/selected-friend-list-user';
import { updateNotificationSetting, type NotificationType } from 'services/user/notification-settings';
import Clipboard from '@react-native-clipboard/clipboard';
import BookMark from 'assets/svgs/bookmark.svg';
import GroupPeople from 'assets/svgs/group-people-2.svg';
import StarIcon from 'assets/svgs/empty-star.svg';
import RemoveStartIcon from 'assets/svgs/RemoveStarIcon.svg';
import CopyText from 'assets/svgs/copyText.svg';
import ReportIcon from 'assets/svgs/report-reels.svg';
import BlackListIcon from 'assets/svgs/blackList.svg';
import AudioVideoIcon from 'assets/svgs/audio-video.svg';
import PostNotificationIcon from 'assets/svgs/post-notification.svg';
import ReelNotificationIcon from 'assets/svgs/reels.svg';

const STARRED_LIMIT = 5;

interface UseProfileActionsProps {
  publicUser: any;
  refetch: () => void;
  handleSheetDismiss: () => void;
  handleReportUser: () => void;
  handleBlockUser: () => void;
  referralLink?: string;
  navigation?: NativeStackNavigationProp<RootStackParamList, keyof RootStackParamList>;
}

interface UseProfileActionsReturn {
  profileBtns: any[];
  createNotificationBtns: (setBellNotification: (value: boolean) => void) => any[];
  createHandleNotification: (setBellNotification: (value: boolean) => void) => (type: NotificationType, currentState: boolean) => Promise<void>;
}

export const useProfileActions = ({
  publicUser,
  refetch,
  handleSheetDismiss,
  handleReportUser,
  handleBlockUser,
  referralLink,
  navigation
}: UseProfileActionsProps): UseProfileActionsReturn => {
  const { show } = useContext(AppToastContext);
  const { data: starredUsersData } = useStarredUsers();
  const starredCount = starredUsersData?.users?.length ?? starredUsersData?.count ?? 0;

  const mutationAdd = useMutation({
    mutationFn: async (userId: string) => {
      await addStarUser([userId]);
    },
    onSuccess: () => {
      refetch();
      show({
        message: 'Star Given!',
        type: 'success',
        autoHide: true,
        position: 'center',
        textWeight: 'bold',
        textColor: 'white'
      });
      handleSheetDismiss();
    },
    onError: (e: any) => {
      console.log('Error adding star user: ' + e);
      show({
        message: 'Failed to add star',
        type: 'error',
        autoHide: true,
        position: 'center',
        textWeight: 'bold',
        textColor: 'white'
      });
    }
  });

  const mutationDelete = useMutation({
    mutationFn: async (userId: string) => {
      await deleteStarUser(userId);
    },
    onSuccess: () => {
      refetch();
      show({
        message: 'Star Removed!',
        type: 'success',
        autoHide: true,
        position: 'center',
        textWeight: 'bold',
        textColor: 'white'
      });
      handleSheetDismiss();
    },
    onError: (e: any) => {
      console.log('Error removing star user: ' + e);
      show({
        message: 'Failed to remove star',
        type: 'error',
        autoHide: true,
        position: 'center',
        textWeight: 'bold',
        textColor: 'white'
      });
    }
  });

  const handleAssignStarUser = useCallback(() => {
    if (!publicUser?.user_id) return;
    if (starredCount >= STARRED_LIMIT && navigation) {
      handleSheetDismiss();
      const root = navigation.getParent?.();
      (root ?? navigation).navigate('MyProfile', { screen: 'MyStarsScreen' });
      return;
    }
    mutationAdd.mutate(publicUser.user_id);
  }, [publicUser?.user_id, starredCount, navigation, handleSheetDismiss, mutationAdd]);

  const handleDeleteStarUser = useCallback(() => {
    if (publicUser?.user_id) {
      mutationDelete.mutate(publicUser.user_id);
    }
  }, [publicUser?.user_id, mutationDelete]);

  const handleBookMarkUser = useCallback(async (isBookMarked: boolean = false) => {
    try {
      if (isBookMarked) {
        await removeFromBookmarkUser(publicUser?.user_id as string);
        show({
          message: 'Remove from bookmarks',
          type: 'success',
          autoHide: true,
          position: 'center',
          textWeight: 'bold',
          textColor: 'white'
        });
      } else {
        await addToBookmarkUser(publicUser?.user_id as string);
        show({
          message: 'User added to bookmarks',
          type: 'success',
          autoHide: true,
          position: 'center',
          textWeight: 'bold',
          textColor: 'white'
        });
      }
      refetch();
    } catch (error) {
      console.log('Error', error);
    }
  }, [publicUser?.user_id, refetch, show]);

  const handleSelectedFriend = useCallback(async (userId: string, isSelectedFriend: boolean) => {
    try {
      if (isSelectedFriend) {
        await removeUserFromSelectedFriendList({ friend_id: [userId] });
        show({
          message: `${publicUser?.username.split(' ')[0]} Removed from selected friend`,
          type: 'success',
          autoHide: true,
          position: 'center',
          textWeight: 'bold',
          textColor: 'white'
        });
      } else {
        await addUserToSelectedFriendList({ friend_id: [userId] });
        show({
          message: `${publicUser?.username.split(' ')[0]} added to your selected friend`,
          type: 'success',
          autoHide: true,
          position: 'center',
          textWeight: 'bold',
          textColor: 'white'
        });
      }
      refetch();
    } catch (error) {
      console.log('Error', error);
    }
  }, [publicUser?.username, refetch, show]);

  const handleCopyUserProfile = useCallback(() => {
    const link = referralLink || (publicUser?.username ? `https://api.alemx.com/user/profile/${publicUser?.user_id}` : '');
    if (link) {
      Clipboard.setString(link);
      show({
        message: 'Copied',
        type: 'success',
        autoHide: true,
        position: 'center',
        textWeight: 'bold',
        textColor: 'white'
      });
    }
  }, [referralLink, publicUser?.username, publicUser?.user_id, show]);

  const createHandleNotification = useCallback((setBellNotification: (value: boolean) => void) => {
    return async (type: NotificationType, currentState: boolean) => {
      try {
        if (!publicUser?.is_following) {
          show({
            message: 'User ID is required',
            type: 'error',
            autoHide: true,
            position: 'center',
            textWeight: 'bold',
            textColor: 'white'
          });
          return;
        }

        await updateNotificationSetting({
          user_id: publicUser.user_id,
          notification_type: type,
          enabled: !currentState
        });

        show({
          message: `${!currentState ? 'Enabled' : 'Disabled'} ${type} notifications`,
          type: 'success',
          autoHide: true,
          position: 'center',
          textWeight: 'bold',
          textColor: 'white'
        });

        await refetch();
        setBellNotification(false);
      } catch (error) {
        console.error(`Error updating ${type} notification:`, error);
        show({
          message: 'Failed to update notification settings',
          type: 'error',
          autoHide: true,
          position: 'center',
          textWeight: 'bold',
          textColor: 'white'
        });
      }
    };
  }, [publicUser?.is_following, publicUser?.user_id, refetch, show]);

  const profileBtns = useMemo(() => [
    {
      icon: <BookMark color='rgba(255, 255, 255, 1)' />,
      text: publicUser?.is_bookmarked ? 'Remove from bookmarks' : 'Add to bookmarks',
      textColor: '#FFFFFF',
      onPress: () => handleBookMarkUser(publicUser?.is_bookmarked)
    },
    {
      icon: <GroupPeople color='rgba(255, 255, 255, 1)' />,
      text: publicUser?.is_selected_friend ? 'Remove from Selected friends' : 'Add to Selected friends',
      textColor: '#FFFFFF',
      onPress: () => handleSelectedFriend(publicUser?.user_id ?? '', publicUser?.is_selected_friend ?? false)
    },
    {
      icon: publicUser?.is_star ?
        <RemoveStartIcon color='rgba(255, 255, 255, 1)' width={20} height={20} /> :
        <StarIcon color='rgba(255, 255, 255, 1)' width={20} height={20} />,
      text: publicUser?.is_star ? 'Remove a star' : 'Give a star',
      textColor: '#FFFFFF',
      onPress: () => publicUser?.is_star ? handleDeleteStarUser() : handleAssignStarUser()
    },
    {
      icon: <CopyText color='rgba(255, 255, 255, 1)' />,
      text: 'Copy link',
      textColor: '#FFFFFF',
      onPress: handleCopyUserProfile
    },
    {
      icon: <ReportIcon color='rgba(255, 128, 0, 1)' />,
      text: 'Report',
      textColor: '#FF8000',
      onPress: handleReportUser
    },
    {
      icon: <BlackListIcon color='rgba(113, 113, 113, 1)' />,
      text: publicUser?.is_blocked ? 'Remove from blacklist' : 'Add to Blacklist',
      textColor: '#FF8000',
      onPress: handleBlockUser
    }
  ], [publicUser, handleBookMarkUser, handleSelectedFriend, handleDeleteStarUser, handleAssignStarUser, handleCopyUserProfile, handleReportUser, handleBlockUser]);

  const createNotificationBtns = useCallback((setBellNotification: (value: boolean) => void) => {
    const handleNotification = createHandleNotification(setBellNotification);
    return [
      {
        icon: <AudioVideoIcon color='rgba(255, 255, 255, 1)' />,
        text: publicUser?.is_story_notification_on ? 'Turn off story notifications' : 'Notify about stories',
        textColor: '#FFFFFF',
        onPress: () => handleNotification('stories', publicUser?.is_story_notification_on ?? false)
      },
      {
        icon: <PostNotificationIcon color='rgba(255, 255, 255, 1)' />,
        text: publicUser?.is_post_notification_on ? 'Turn off post notifications' : 'Notify about posts',
        textColor: '#FFFFFF',
        onPress: () => handleNotification('posts', publicUser?.is_post_notification_on ?? false)
      },
      {
        icon: <ReelNotificationIcon width={20} height={20} color='rgba(255, 255, 255, 1)' />,
        text: publicUser?.is_reel_notification_on ? 'Turn off reel notifications' : 'Notify about reels',
        textColor: '#FFFFFF',
        onPress: () => handleNotification('reels', publicUser?.is_reel_notification_on ?? false)
      }
    ];
  }, [publicUser, createHandleNotification]);

  return {
    profileBtns,
    createNotificationBtns,
    createHandleNotification
  };
};

