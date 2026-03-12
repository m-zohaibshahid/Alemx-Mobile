import { useCallback } from 'react';
import { useNavigation } from '@react-navigation/native';
import { useAppToast } from '@app/wallet/common/components/AppToast/useAppToast';
import { hideStory } from 'services/stories/hide-story';
import { createStoryComment } from 'services/stories/create-story-comment';
import { reactionStory } from 'services/stories/reaction-story';
import { reportStory } from 'services/stories/report-story';
import { trackStoryView } from 'services/stories/analytics';
import { useNotInterestedPost } from 'services/stories/bookmark-story';
import useUnfollow from 'services/user/use-unfollow';
import { useTurnOffStoryNotifications, useTurnOnStoryNotifications } from 'services/stories/bookmark-story';
import { AppToastContext } from 'wallet/common/components/AppToast/context';
import { useContext } from 'react';
import { useDownloadToDeviceWithProgress } from 'hooks/useDownloadToDeviceWithProgress';
import { CameraRoll } from '@react-native-camera-roll/camera-roll';
import { useSimpleChat } from 'hooks/useSimpleChat';
import { createGroup } from 'services/chat/groups';
import type { ActiveStoryData } from '../index';
import type { User } from 'types/base/User';

export function useStoryInteractions(
  activeStory: ActiveStoryData | null,
  user: User | null,
  ownerUser: User | null,
  setIsSheetOpen: (value: boolean) => void,
  setShowStoryMenu: (value: boolean) => void,
  setStoryMenu: (value: boolean) => void,
  setIsVisibleNotice: (value: boolean) => void,
  setTypeNotice: (value: 'delete' | 'hide' | null) => void,
  setIsVisibleHideAuthor: (value: boolean) => void,
  setShowSaveConfirmation: (value: boolean) => void,
  setTextComment: (value: string) => void,
  setIsKeyboardVisible: (value: boolean) => void,
  handleKeyboardClose: () => void,
  handleCloseMenuSheet: () => void,
  handleCloseReportSheet: () => void,
  stopMusic: () => Promise<void>
) {
  const navigation = useNavigation();
  const { show } = useContext(AppToastContext);
  const { showSuccess, showError } = useAppToast();
  const { mutate: notInterested } = useNotInterestedPost();
  const { mutate: unfollow } = useUnfollow();
  const turnOnStoryNotifications = useTurnOnStoryNotifications();
  const turnOffStoryNotifications = useTurnOffStoryNotifications();

  const { download, isDownloading, progress, currentFileName, cancelDownload } = useDownloadToDeviceWithProgress();

  const handleSave = useCallback(async () => {
    try {
      if (!activeStory?.content) return;

      // Get media URL from story content
      const mediaUrl = activeStory.content.uri ||
        activeStory.content.path ||
        (activeStory.content as any)?.videoUrl ||
        '';

      if (!mediaUrl) {
        showError('Unable to get story media URL');
        return;
      }

      // Determine file type and extension
      const isVideo = activeStory.content.type?.includes('video') ||
        activeStory.content.isRawPhoto === false ||
        mediaUrl.includes('.mp4') ||
        mediaUrl.includes('.mov') ||
        mediaUrl.includes('.avi');

      const extension = isVideo ? 'mp4' : 'jpg';
      const storyId = activeStory.content.story_id || activeStory.content.id || Date.now();
      const fileName = `story_${storyId}.${extension}`;

      setShowStoryMenu(false);
      setStoryMenu(false);

      await download({
        url: mediaUrl,
        fileName: fileName,
        showToast: false,
        onSuccess: async (filePath) => {
          try {
            if (filePath) {
              const mediaType: 'photo' | 'video' = isVideo ? 'video' : 'photo';
              await CameraRoll.save(filePath, { type: mediaType, album: 'Stories' });
            }
            console.log('✅ Story downloaded successfully to:', filePath);
            setShowSaveConfirmation(true);
            setTimeout(() => setShowSaveConfirmation(false), 2000);
          } catch (e) {
            console.error('Error saving story to gallery:', e);
            showError('Downloaded but failed to save to gallery');
          }
        },
        onError: (error) => {
          console.error('❌ Story download failed:', error);
          showError('Failed to download story');
        },
      });
    } catch (error) {
      console.error('Error in handleSave:', error);
      showError('Error saving story to device');
    }
  }, [activeStory, download, setShowStoryMenu, setStoryMenu, setShowSaveConfirmation, showError]);

  const handleHideAuthorStory = useCallback(async () => {
    try {
      if (!activeStory?.content) return;
      await hideStory(activeStory?.content.id);
      setShowStoryMenu(false);
      setIsVisibleHideAuthor(false);
      show({
        message: "Author's Story hidden successfully",
        type: "success",
        autoHide: true,
        position: "center",
        textWeight: "bold",
        textColor: "white"
      });
    } catch (error) {
      if ((error as any)?.response?.status === 400) {
        show({
          message: 'Author already hidden',
          type: 'error',
          autoHide: true,
          position: 'center',
          textWeight: 'bold',
          textColor: 'white'
        });
      }
    }
  }, [activeStory?.content, show, setShowStoryMenu, setIsVisibleHideAuthor]);

  const handleUnfollow = useCallback(() => {
    const userId = user?.user_id;
    if (!userId) return;

    unfollow(userId, {
      onSuccess: () => {
        setIsSheetOpen(false);
        setStoryMenu(false);
        show({
          message: "User unfollowed successfully",
          type: "success",
          autoHide: true,
          position: "center",
          textWeight: "bold",
          textColor: "white"
        });
      },
      onError: () => {
        setIsSheetOpen(false);
        setStoryMenu(false);
        show({
          message: "Already unfollowed or something went wrong",
          type: "error",
          autoHide: true,
          position: "center",
          textWeight: "bold",
          textColor: "white"
        });
      }
    });
  }, [user?.user_id, unfollow, setIsSheetOpen, setStoryMenu, show]);

  const handleNotInterested = useCallback(() => {
    const storyId = activeStory?.content?.story_id;
    if (!storyId) return;
    notInterested(storyId, {
      onSuccess: () => {
        setIsSheetOpen(false);
        setStoryMenu(false);
        show({
          message: "Story marked as not interested",
          type: "success",
          autoHide: true,
          position: "center",
          textWeight: "bold",
          textColor: "white"
        });
      },
      onError: () => {
        setIsSheetOpen(false);
        setStoryMenu(false);
        show({
          message: 'Story already marked as not interested',
          type: 'error',
          autoHide: true,
          position: 'center',
          textWeight: 'bold',
          textColor: 'white'
        });
      }
    });
  }, [activeStory?.content?.story_id, notInterested, setIsSheetOpen, setStoryMenu, show]);

  const { getOrCreateChat, sendMessage } = useSimpleChat();

  const handleSendMessage = useCallback(async (textComment: string) => {
    try {
      const recipientId = user?.user_id?.toString() || user?.id?.toString();
      if (!textComment || !recipientId) {
        console.warn('⚠️ [STORY_REPLY] Missing content or recipient');
        return;
      }

      let chatId: string;
      try {
        // Try to find existing chat first
        const chat = await getOrCreateChat(recipientId);
        chatId = chat.id;
      } catch {
        // No existing chat — create a new DIRECT chat via API
        console.log('💬 [STORY_REPLY] No existing chat, creating DIRECT chat with:', recipientId);
        const createRes = await createGroup({
          type: 'DIRECT',
          name: '',
          member_ids: [recipientId],
        });
        if (!createRes.success || !createRes.group) {
          throw new Error('Failed to create chat');
        }
        chatId = createRes.group.id;
      }

      // Send message via REST using the existing sendMessage hook
      await sendMessage(chatId, textComment, 'TEXT');
      showSuccess('Message sent successfully');
      setTextComment('');
      handleKeyboardClose();
    } catch (e) {
      console.error('Error sending story reply message:', e);
      showError('Failed to send message');
      setTextComment('');
      handleKeyboardClose();
    }
  }, [user, getOrCreateChat, sendMessage, setTextComment, handleKeyboardClose, showSuccess, showError]);

  const handleClickReaction = useCallback(async (smile: string) => {
    if (!activeStory) return;
    try {
      const storyId = activeStory?.content?.story_id || activeStory?.content?.id;
      if (!storyId) {
        console.log('Error: No story ID found for reaction');
        return;
      }

      const data = {
        story_id: Number(storyId),
        reaction: smile
      };

      await reactionStory(data);
      setIsKeyboardVisible(false);
      handleKeyboardClose();
    } catch (e) {
      console.log('Error reaction story:', e);
    }
  }, [activeStory, setIsKeyboardVisible, handleKeyboardClose]);

  const handleSendReport = useCallback(async (reason: string) => {
    if (reason && activeStory?.content?.id) {
      try {
        const data = {
          content_type: 'STORY',
          content_id: activeStory?.content?.id,
          report: reason
        };
        await reportStory(data);
        showSuccess('Report successfully sent');
        handleCloseMenuSheet();
        handleCloseReportSheet();
      } catch (e) {
        console.log('Error send report: ' + e);
      }
    }
  }, [activeStory?.content?.id, handleCloseMenuSheet, handleCloseReportSheet]);

  const handleViewStory = useCallback(async (storyId: string) => {
    try {
      await trackStoryView(String(storyId));
    } catch (e) {
      console.log('Error track story view: ' + e);
    }
  }, []);

  const handleToggleNotification = useCallback(async (isNotificationOn: boolean, setIsNotificationOn: (value: boolean) => void) => {
    try {
      const authorId = user?.profile_data?.user_id?.toString() || user?.user_id?.toString();
      if (!authorId) return;

      if (isNotificationOn) {
        await turnOffStoryNotifications.mutateAsync(authorId);
        setIsNotificationOn(false);
      } else {
        await turnOnStoryNotifications.mutateAsync(authorId);
        setIsNotificationOn(true);
      }

      show({
        message: isNotificationOn ? 'Notifications turned off' : 'Notifications turned on',
        type: 'success',
        autoHide: true,
        position: 'center',
        textWeight: 'bold',
        textColor: 'white'
      });
    } catch (error: any) {
      const status = error?.response?.status;
      const backendMessage = error?.response?.data?.message;

      // Avoid noisy Axios stack in Metro, log only compact info
      console.log('Error toggling notifications. Status:', status, 'Message:', backendMessage);

      show({
        message: backendMessage || 'Failed to toggle notifications',
        type: 'error',
        autoHide: true,
        position: 'center',
        textWeight: 'bold',
        textColor: 'white'
      });
    } finally {
      setStoryMenu(false);
    }
  }, [user?.profile_data?.user_id, user?.user_id, show, turnOffStoryNotifications, turnOnStoryNotifications, setStoryMenu]);

  return {
    handleSave,
    handleHideAuthorStory,
    handleUnfollow,
    handleNotInterested,
    handleSendMessage,
    handleClickReaction,
    handleSendReport,
    handleViewStory,
    handleToggleNotification,
    isDownloading,
    progress,
    currentFileName,
    cancelDownload
  };
}


