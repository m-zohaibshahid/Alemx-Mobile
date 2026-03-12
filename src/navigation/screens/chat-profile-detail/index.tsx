import React, { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from 'store/redux/reelDataSlice';
import { View, StatusBar, Platform, Dimensions, Modal, Pressable, Text } from 'react-native';
import RNFS from 'react-native-fs';
import ImageView from 'react-native-image-viewing';
import { viewDocument } from '@react-native-documents/viewer';
import Animated, {
  useSharedValue,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useAnimatedReaction,
  interpolate,
  Extrapolate,
  runOnJS,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { RootStackScreenProps } from 'types/navigation';
import { COLORS } from 'lib/colors';
import { useChat } from 'hooks/useChat';
import { muteChat, unmuteChat, setAutoDelete, getAutoDelete, clearMessages } from 'services/chat/chats';
import DatePicker from 'react-native-date-picker';
import { MuteDurationModal } from 'components/chat/molecules/mute-duration-modal';
import { ClearMessagesModal } from 'components/chat/molecules/clear-messages-modal';
import { AutoDeleteModal, durationApiToDisplayLabel } from 'components/chat/molecules/auto-delete-modal';
import { MediaVisibilityModal } from 'components/chat/molecules/media-visibility-modal';
import { MoreMenuModal } from 'components/chat/molecules/more-menu-modal';
import { ChatProfileCompactHeader } from 'components/chat/molecules/chat-profile-compact-header';
import SearchBar from 'components/ui/search-bar';
import { ChatProfileDetailContent } from 'components/chat/organisms/chat-profile-detail-content';
import type { ChatProfileTabType } from 'components/chat/molecules/chat-profile-tabs';
import GeneralModal from 'components/GeneralModal';
import { useLinkPreviews } from 'hooks/useLinkPreviews';
import { LinksList } from 'components/chat/organisms/links-list';
import { VoiceList } from 'components/chat/organisms/voice-list';
import { FilesList, type ApiFileItem } from 'components/chat/organisms/files-list';
import { MediaList, type MediaListItem } from 'components/chat/organisms/media-list';
import { ChatMediaViewerModal } from 'components/chat/organisms/chat-media-viewer-modal';
import LoadingModal from 'components/modals/loading';
import { getMimeTypeFromFilename } from 'services/chat/media';
import { getViewerFileTypeForPlatform } from 'lib/utils/viewer-file-type';
import { showErrorToast } from 'lib/utils/toast';
import useUser from 'store/user';
import { useProfileContent } from 'hooks/useProfileContent';
import { clearProfileContentCache, type ProfileContentType } from 'services/chat/profile-content';
import type { LinkItem } from 'hooks/useLinkPreviews';
import { ForwardScreen } from 'components/chat/organisms/forward-screen';
import { useShareableContacts } from 'hooks/useShareableContacts';
import { useFocusEffect } from '@react-navigation/native';
import changeNavigationBarColor from 'react-native-navigation-bar-color';
import {
  getChatMediaVisibility,
  setChatMediaVisibility,
  type ChatMediaVisibility,
} from 'lib/storage/chatMediaVisibilityStorage';

import CallIcon from 'assets/svgs/call-icon.svg';
import VideoCallIcon from 'assets/svgs/stepper/video-call.svg';
import ProfileIcon from 'assets/svgs/profile-icon.svg';
import BellIcon from 'assets/svgs/bell_icon.svg';
import MoreIcon from 'assets/svgs/horizontal-menu.svg';
import UnmuteIcon from 'assets/svgs/unMute-bell.svg';

const COMPACT_HEADER_THRESHOLD = 200;
const COMPACT_HEADER_ANIMATION_RANGE = 60;

const TOOLS = [
  { key: 'call', label: 'Call', Icon: CallIcon },
  { key: 'video', label: 'Video', Icon: VideoCallIcon },
  { key: 'profile', label: 'Profile', Icon: ProfileIcon },
  { key: 'mute', label: 'Mute', Icon: BellIcon },
  { key: 'more', label: 'More', Icon: MoreIcon },
];

const TABS: ChatProfileTabType[] = ['Media', 'Links', 'Voice', 'Files'];

function ChatProfileDetailScreen({
  route,
  navigation,
}: RootStackScreenProps<'ChatProfileDetail'>) {
  const {
    userId,
    chatId,
    userData,
    presenceStatus,
    lastSeen,
  } = route.params || {};
  const { getChat, updateChat, setAutoDeleteSettings, updateAutoDeleteSettings, clearMessagesForChat } = useChat();
  const autoDeleteSettings = useSelector((state: RootState) =>
    chatId ? state.chat?.autoDeleteByGroup?.[chatId] : undefined
  );
  const moreButtonRef = useRef<View>(null);
  const compactMoreButtonRef = useRef<View>(null);
  const muteButtonRef = useRef<View>(null);
  const selectedTabRef = useRef<ChatProfileTabType>('Media');
  const user = useUser((state) => state.user);

  const [selectedTab, setSelectedTab] = useState<ChatProfileTabType>('Media');
  selectedTabRef.current = selectedTab;
  const [moreMenuVisible, setMoreMenuVisible] = useState(false);
  const [moreMenuPosition, setMoreMenuPosition] = useState<{ x: number; y: number } | null>(null);
  const [muteModalVisible, setMuteModalVisible] = useState(false);
  const [isDateTimePickerVisible, setIsDateTimePickerVisible] = useState(false);
  const [mutePickerDate, setMutePickerDate] = useState<Date>(() => new Date());
  const [clearMessagesModalVisible, setClearMessagesModalVisible] = useState(false);
  const [secretChatModalVisible, setSecretChatModalVisible] = useState(false);
  const [autoDeleteModalVisible, setAutoDeleteModalVisible] = useState(false);
  const [selectedAutoDelete, setSelectedAutoDelete] = useState<string>('off');
  const [compactHeaderVisible, setCompactHeaderVisible] = useState(false);
  const [isShareModalVisible, setIsShareModalVisible] = useState(false);
  const [imageViewingVisible, setImageViewingVisible] = useState(false);
  const [imageViewingImages, setImageViewingImages] = useState<Array<{ uri: string }>>([]);
  const [imageViewingIndex, setImageViewingIndex] = useState(0);
  const [chatMediaViewerVisible, setChatMediaViewerVisible] = useState(false);
  const [chatMediaViewerItems, setChatMediaViewerItems] = useState<Array<{ id: string; url: string; type: 'image' | 'video' }>>([]);
  const [chatMediaViewerInitialIndex, setChatMediaViewerInitialIndex] = useState(0);
  const [openingDocument, setOpeningDocument] = useState(false);
  const openingDocumentRef = useRef(false);
  const [mediaVisibilityModalVisible, setMediaVisibilityModalVisible] = useState(false);
  const [mediaVisibilityValue, setMediaVisibilityValue] = useState<ChatMediaVisibility>(() => getChatMediaVisibility());
  const [searchVisible, setSearchVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { contacts: shareableContacts, loading: shareableLoading, ensureLoaded: ensureShareableLoaded } =
    useShareableContacts();

  const durationApiToUi = useCallback((apiDuration: string | undefined): string => {
    if (!apiDuration || apiDuration === 'off') return 'off';
    const map: Record<string, string> = {
      '1d': '1day',
      '1w': '1week',
      '1m': '1month',
      '3m': '3months',
      '6m': '6months',
      '1y': '1year',
    };
    return map[apiDuration] ?? 'off';
  }, []);

  useEffect(() => {
    if (!chatId) return;
    getAutoDelete(chatId)
      .then((res) => {
        if (res.success && res.duration !== undefined) {
          setAutoDeleteSettings({ groupId: chatId, duration: res.duration, auto_delete_after: res.auto_delete_after });
          setSelectedAutoDelete(durationApiToUi(res.duration));
        }
      })
      .catch(() => { });
  }, [chatId, setAutoDeleteSettings, durationApiToUi]);

  useEffect(() => {
    if (autoDeleteSettings?.duration !== undefined) {
      setSelectedAutoDelete(durationApiToUi(autoDeleteSettings.duration));
    }
  }, [autoDeleteSettings?.duration, durationApiToUi]);

  const chat = useMemo(() => (chatId ? getChat(chatId) : null), [chatId, getChat]);
  const isMuted = useMemo(() => chat?.isMuted ?? false, [chat?.isMuted]);

  const profileContentType: ProfileContentType | null = useMemo(() => {
    switch (selectedTab) {
      case 'Media':
        return 'media';
      case 'Links':
        return 'links';
      case 'Voice':
        return 'voice';
      case 'Files':
        return 'files';
      default:
        return null;
    }
  }, [selectedTab]);

  const { items: profileContentItems, loading: profileContentLoading } = useProfileContent(
    chatId ?? undefined,
    profileContentType
  );

  const apiMediaItems = useMemo((): MediaListItem[] => {
    if (selectedTab !== 'Media' || !Array.isArray(profileContentItems)) return [];
    return profileContentItems
      .map((item: any, index: number) => {
        const rawUrl = item.url ?? item.media_url ?? item.file_url ?? '';
        const uri =
          rawUrl.startsWith('http') || rawUrl.startsWith('file') || rawUrl.startsWith('content')
            ? rawUrl
            : '';

        const mediaType: 'image' | 'video' = item.mime_type === 'video/mp4' ? 'video' : 'image';
        return {
          id: item.id ?? item.media_id ?? item.message_id ?? `media-${index}`,
          uri,
          type: mediaType,
          duration: item.duration ?? item.duration_seconds,
          thumbnail: item.thumbnail_url ?? item.thumbnail,
        };
      })
      .filter((m) => m.uri || m.id) as MediaListItem[];
  }, [selectedTab, profileContentItems]);

  const apiLinks = useMemo((): LinkItem[] => {
    if (selectedTab !== 'Links' || !Array.isArray(profileContentItems)) return [];
    return profileContentItems
      .map((item: any, index: number) => ({
        id: item.id ?? item.message_id ?? `link-${index}`,
        url: item.url ?? item.link_url ?? '',
        title: item.title ?? item.message_text,
        description: item.description,
        imageUrl: item.image_url ?? item.preview_image,
        timestamp: item.created_at ? new Date(item.created_at).getTime() : item.timestamp,
      }))
      .filter((l: LinkItem) => l.url);
  }, [selectedTab, profileContentItems]);

  const { linkPreviews, loadingPreviews } = useLinkPreviews(apiLinks);

  const apiVoiceMessages = useMemo(() => {
    if (selectedTab !== 'Voice' || !Array.isArray(profileContentItems)) return [];
    return profileContentItems.map((item: any) => ({
      id: item.id ?? item.message_id,
      senderId: item.sender_id ?? item.senderId,
      senderName: item.sender_username ?? item.senderName,
      senderAvatar: item.sender_avatar ?? item.senderAvatar,
      type: 'audio',
      metadata: { duration: item.duration ?? item.duration_seconds },
      mediaItems: item.media_url
        ? [{ url: item.media_url, duration: item.duration ?? item.duration_seconds }]
        : [],
      timestamp: item.created_at ? new Date(item.created_at).getTime() : item.timestamp,
    }));
  }, [selectedTab, profileContentItems]);

  const apiFiles = useMemo((): ApiFileItem[] => {
    if (selectedTab !== 'Files' || !Array.isArray(profileContentItems)) return [];
    return profileContentItems
      .map((item: any) => ({
        chat_id: item.chat_id ?? chatId ?? '',
        message_id: item.message_id ?? item.id,
        sender_id: item.sender_id,
        timestamp: item.timestamp ?? item.created_at,
        media_id: item.media_id,
        media_url: item.media_url ?? item.file_url ?? item.url,
        mime_type: item.mime_type ?? item.media_type,
        file_name: item.file_name ?? item.fileName ?? 'File',
        file_size: item.file_size ?? item.fileSize,
      }))
      .filter((f) => !!f.media_url);
  }, [selectedTab, profileContentItems, chatId]);

  const displayName = useMemo(() => {
    if (userData?.name) return userData.name;
    if (chat?.name) return chat.name;
    return 'Unknown User';
  }, [userData?.name, chat?.name]);

  const displayAvatar = useMemo(() => {
    if (userData?.avatar) return userData.avatar;
    if (chat?.avatar) return chat.avatar;
    if (chat?.otherUserAvatar) return chat.otherUserAvatar;
    return '';
  }, [userData?.avatar, chat?.avatar, chat?.otherUserAvatar]);

  const statusText = useMemo(() => {
    if (presenceStatus === 'online') return 'Online';
    if (lastSeen) return lastSeen;
    return 'Offline';
  }, [presenceStatus, lastSeen]);



  const activeTabLengthText = useMemo(() => {
    switch (selectedTab) {
      case 'Media': {
        const photos = apiMediaItems.filter((m) => m.type === 'image').length;
        const videos = apiMediaItems.filter((m) => m.type === 'video').length;
        if (photos === 0 && videos === 0) return 'No media';
        if (videos === 0) return `${photos} ${photos === 1 ? 'photo' : 'photos'}`;
        if (photos === 0) return `${videos} ${videos === 1 ? 'video' : 'videos'}`;
        return `${photos} photos, ${videos} videos`;
      }
      case 'Links':
        return `${apiLinks.length} ${apiLinks.length === 1 ? 'link' : 'links'}`;
      case 'Voice':
        return `${apiVoiceMessages.length} ${apiVoiceMessages.length === 1 ? 'voice message' : 'voice messages'}`;
      case 'Files':
        return `${apiFiles.length} ${apiFiles.length === 1 ? 'file' : 'files'}`;
      default:
        return 'No media';
    }
  }, [selectedTab, apiMediaItems, apiLinks.length, apiVoiceMessages.length, apiFiles.length]);

  const filteredApiMediaItems = useMemo(() => {
    if (!searchQuery.trim()) return apiMediaItems;
    const q = searchQuery.toLowerCase().trim();
    return apiMediaItems.filter((m) => (m.uri || '').toLowerCase().includes(q) || (m.id || '').toLowerCase().includes(q));
  }, [apiMediaItems, searchQuery]);

  const filteredApiLinks = useMemo(() => {
    if (!searchQuery.trim()) return apiLinks;
    const q = searchQuery.toLowerCase().trim();
    return apiLinks.filter(
      (l) =>
        (l.title || '').toLowerCase().includes(q) ||
        (l.url || '').toLowerCase().includes(q) ||
        (l.description || '').toLowerCase().includes(q)
    );
  }, [apiLinks, searchQuery]);

  const filteredApiVoiceMessages = useMemo(() => {
    if (!searchQuery.trim()) return apiVoiceMessages;
    const q = searchQuery.toLowerCase().trim();
    return apiVoiceMessages.filter((m) => (m.senderName || '').toLowerCase().includes(q));
  }, [apiVoiceMessages, searchQuery]);

  const filteredApiFiles = useMemo(() => {
    if (!searchQuery.trim()) return apiFiles;
    const q = searchQuery.toLowerCase().trim();
    return apiFiles.filter((f) => {
      const name = (f as ApiFileItem).file_name ?? (f as { fileName?: string }).fileName ?? '';
      return name.toLowerCase().includes(q);
    });
  }, [apiFiles, searchQuery]);

  const openSearchFromCompactHeader = useCallback(() => {
    setSearchVisible((v) => !v);
    if (searchVisible) setSearchQuery('');
  }, [searchVisible]);

  const scrollY = useSharedValue(0);
  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (e) => {
      scrollY.value = e.contentOffset.y;
    },
  });

  useAnimatedReaction(
    () => scrollY.value >= COMPACT_HEADER_THRESHOLD - COMPACT_HEADER_ANIMATION_RANGE,
    (visible) => {
      runOnJS(setCompactHeaderVisible)(visible);
    }
  );

  const compactHeaderStyle = useAnimatedStyle(() => {
    const start = COMPACT_HEADER_THRESHOLD - COMPACT_HEADER_ANIMATION_RANGE;
    const end = COMPACT_HEADER_THRESHOLD;
    const opacity = interpolate(scrollY.value, [start, end], [0, 1], Extrapolate.CLAMP);
    const translateY = interpolate(scrollY.value, [start, end], [12, 0], Extrapolate.CLAMP);
    return {
      opacity,
      transform: [{ translateY }],
    };
  });

  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const profileShareUrl = useMemo(() => {
    const targetId = userId || chat?.otherUserId;
    if (!targetId) return '';
    return `https://alem.me/profile/${targetId}`;
  }, [userId, chat?.otherUserId]);

  const handleShare = useCallback(() => {
    setIsShareModalVisible(true);
    ensureShareableLoaded();
  }, [ensureShareableLoaded]);

  const handleActionPress = useCallback(
    (action: string) => {
      switch (action) {
        case 'more':
          if (moreButtonRef.current) {
            (moreButtonRef.current as any).measureInWindow(
              (x: number, y: number, width: number, height: number) => {
                setMoreMenuPosition({
                  x: x + width / 2,
                  y: y + height,
                });
                setMoreMenuVisible(true);
              }
            );
          }
          break;
        case 'mute':
          if (isMuted) {
            handleUnmuteChat();
          } else {
            setMuteModalVisible(true);
          }
          break;
        case 'profile':
          if (userId) {
            (navigation as any).navigate('PublicProfile', {
              screen: 'Profile',
              params: { id: userId },
            });
          }
          break;
        default:
          console.log(`${action} pressed`);
          break;
      }
    },
    [isMuted, navigation, userId]
  );

  const handleMoreMenuClose = useCallback(() => {
    setMoreMenuVisible(false);
    setMoreMenuPosition(null);
  }, []);

  const handleMoreMenuSelect = useCallback(
    (action: string) => {
      handleMoreMenuClose();
      setTimeout(() => {
        if (action === 'search') {
          navigation.navigate('Messages', {
            userId,
            chatId,
            userData: userData || { id: userId || '', name: displayName, avatar: displayAvatar },
            enableSearch: true,
          });
        } else if (action === 'clear-messages') {
          setClearMessagesModalVisible(true);
        } else if (action === 'secret-chat') {
          setSecretChatModalVisible(true);
        } else if (action === 'auto-delete') {
          setAutoDeleteModalVisible(true);
        } else if (action === 'media-visibility') {
          setMediaVisibilityModalVisible(true);
        } else {
          console.log(`More menu action: ${action}`);
        }
      }, 150);
    },
    [handleMoreMenuClose, navigation, userId, chatId, userData, displayName, displayAvatar]
  );

  const handleMuteChat = useCallback(
    async (durationOrTimestamp: string) => {
      if (!chatId) return;
      try {
        let muteRequest: {
          duration: '1h' | '8h' | '1d' | '3d' | 'forever' | 'custom';
          custom_timestamp?: string;
        } = { duration: '1h' };
        if (durationOrTimestamp === '1hour') muteRequest.duration = '1h';
        else if (durationOrTimestamp === '8hours') muteRequest.duration = '8h';
        else if (durationOrTimestamp === '1day') muteRequest.duration = '1d';
        else if (durationOrTimestamp === '3days') muteRequest.duration = '3d';
        else if (durationOrTimestamp === 'forever') muteRequest.duration = 'forever';
        else if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(durationOrTimestamp)) {
          muteRequest.duration = 'custom';
          muteRequest.custom_timestamp = durationOrTimestamp;
        }
        const response = await muteChat(chatId, muteRequest);
        if (response.success) {
          updateChat(chatId, { isMuted: true });
          setMuteModalVisible(false);
        } else {
          console.error('❌ Failed to mute chat:', response);
        }
      } catch (error) {
        console.error('❌ Error muting chat:', error);
      }
    },
    [chatId, updateChat]
  );

  const handleUnmuteChat = useCallback(async () => {
    if (!chatId) return;
    try {
      const response = await unmuteChat(chatId);
      if (response.success) {
        updateChat(chatId, { isMuted: false });
      } else {
        console.error('❌ Failed to unmute chat:', response);
      }
    } catch (error) {
      console.error('❌ Error unmuting chat:', error);
    }
  }, [chatId, updateChat]);

  const handleMuteOptionSelect = useCallback(
    (value: string) => {
      if (value === 'custom') {
        setMuteModalVisible(false);
        setIsDateTimePickerVisible(true);
      } else {
        handleMuteChat(value);
      }
    },
    [handleMuteChat]
  );

  const handleDateTimePickerClose = useCallback(() => {
    setIsDateTimePickerVisible(false);
  }, []);

  const handleMuteModalClose = useCallback(() => {
    setMuteModalVisible(false);
  }, []);

  const handleAutoDelete = useCallback(
    async (value: string) => {
      if (!chatId) return;
      try {
        const map: Record<string, 'off' | '1d' | '1w' | '1m' | '3m' | '6m' | '1y'> = {
          off: 'off',
          '1day': '1d',
          '1week': '1w',
          '1month': '1m',
          '3months': '3m',
          '6months': '6m',
          '1year': '1y',
        };
        const apiDuration = map[value] ?? 'off';
        const response = await setAutoDelete(chatId, { duration: apiDuration });
        if (response.success) {
          setSelectedAutoDelete(value);
          setAutoDeleteModalVisible(false);
          updateAutoDeleteSettings({
            groupId: chatId,
            duration: apiDuration,
            auto_delete_after: response.auto_delete_after,
          });
        } else {
          console.error('❌ Failed to set auto-delete:', response);
        }
      } catch (error) {
        console.error('❌ Error setting auto-delete:', error);
      }
    },
    [chatId, updateAutoDeleteSettings]
  );

  const handleClearMessages = useCallback(async () => {
    if (!chatId) return;
    try {
      const response = await clearMessages(chatId);
      if (response.success) {
        clearMessagesForChat(chatId);
        clearProfileContentCache(chatId);
        setClearMessagesModalVisible(false);
      }
    } catch (error) {
      console.error('Failed to clear messages:', error);
    }
  }, [chatId, clearMessagesForChat]);

  const openPdfOrDocument = useCallback(
    async (remoteUrl: string, fileName: string, mimeType: string) => {
      if (openingDocumentRef.current) return;
      openingDocumentRef.current = true;
      setOpeningDocument(true);
      try {
        const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_') || `doc_${Date.now()}`;
        const localPath = `${RNFS.DocumentDirectoryPath}/${safeName}`;
        const { statusCode } = await RNFS.downloadFile({ fromUrl: remoteUrl, toFile: localPath }).promise;
        if (statusCode !== 200 && statusCode !== 201) {
          throw new Error(`Download failed with status ${statusCode}`);
        }

        const fileUri = `file://${localPath}`;
        const viewerFileType = getViewerFileTypeForPlatform(mimeType || 'application/octet-stream', fileName);
        await viewDocument({ uri: fileUri, grantPermissions: 'read' })
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Could not open file';
        console.error('Error opening document:', err);
        showErrorToast(message);
      } finally {
        openingDocumentRef.current = false;
        setOpeningDocument(false);
      }
    },
    []
  );

  const handleMediaPress = useCallback(
    (item: MediaListItem, index: number) => {
      const items = apiMediaItems.map((m) => ({ id: m.id, url: m.uri, type: m.type }));
      const idx = Math.max(0, Math.min(index, items.length - 1));
      const allImages = items.every((i) => i.type === 'image');
      if (allImages && items.length > 0) {
        setImageViewingImages(items.map((i) => ({ uri: i.url })));
        setImageViewingIndex(idx);
        setImageViewingVisible(true);
      } else {
        setChatMediaViewerItems(items);
        setChatMediaViewerInitialIndex(idx);
        setChatMediaViewerVisible(true);
      }
    },
    [apiMediaItems]
  );

  const handleFilePress = useCallback(
    (file: ApiFileItem | { fileUrl?: string; media_url?: string; fileName?: string; file_name?: string; mime_type?: string }) => {
      const url = (file as ApiFileItem).media_url ?? (file as { fileUrl?: string }).fileUrl;
      if (!url) {
        showErrorToast('File is not available');
        return;
      }
      const fileName = (file as ApiFileItem).file_name ?? (file as { fileName?: string }).fileName ?? url.split('/').pop() ?? 'file';
      const mimeType = (file as ApiFileItem).mime_type ?? (file as { mime_type?: string }).mime_type ?? getMimeTypeFromFilename(fileName) ?? 'application/octet-stream';
      const mime = mimeType.toLowerCase();
      if (mime.startsWith('image/')) {
        setImageViewingImages([{ uri: url }]);
        setImageViewingIndex(0);
        setImageViewingVisible(true);
        return;
      }
      if (mime.startsWith('video/')) {
        setChatMediaViewerItems([{ id: (file as ApiFileItem).message_id ?? (file as ApiFileItem).media_id ?? 'file', url, type: 'video' }]);
        setChatMediaViewerInitialIndex(0);
        setChatMediaViewerVisible(true);
        return;
      }
      openPdfOrDocument(url, fileName, mimeType);
    },
    [openPdfOrDocument]
  );

  const renderContent = () => {
    const showSearchNoResults =
      searchVisible &&
      searchQuery.trim() &&
      (() => {
        switch (selectedTab) {
          case 'Media':
            return filteredApiMediaItems.length === 0;
          case 'Links':
            return filteredApiLinks.length === 0;
          case 'Voice':
            return filteredApiVoiceMessages.length === 0;
          case 'Files':
            return filteredApiFiles.length === 0;
          default:
            return false;
        }
      })();

    if (showSearchNoResults) {
      return (
        <View className="flex-1 items-center justify-center py-12 px-4">
          <Text className="text-txt-dm-secondary text-base">No results</Text>
        </View>
      );
    }

    switch (selectedTab) {
      case 'Media':
        return (
          <MediaList
            media={filteredApiMediaItems}
            onMediaPress={handleMediaPress}
            useExternalViewer
            loading={profileContentLoading}
          />
        );
      case 'Links':
        return (
          <LinksList
            links={filteredApiLinks}
            linkPreviews={linkPreviews}
            loadingPreviews={loadingPreviews}
          />
        );
      case 'Voice':
        return (
          <VoiceList
            voiceMessages={filteredApiVoiceMessages}
            currentUserId={user?.id}
            loading={profileContentLoading}
          />
        );
      case 'Files':
        return <FilesList files={filteredApiFiles} onFilePress={handleFilePress} loading={profileContentLoading} />;
      default:
        return null;
    }
  };

  const openMoreFromCompactHeader = useCallback(() => {
    const ref = compactMoreButtonRef.current;
    if (ref) {
      (ref as any).measureInWindow((x: number, y: number, width: number, height: number) => {
        setMoreMenuPosition({ x: x + width / 2, y: y + height });
        setMoreMenuVisible(true);
      });
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (Platform.OS === 'android') {
        changeNavigationBarColor('#0b0d13', true);
        return () => {
          changeNavigationBarColor('#0b0d13', true);
        };
      }
    }, [])
  );

  return (
    <SafeAreaView className="flex-1 bg-[#131420]" edges={['top', 'bottom']}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bottomSheetBg} />

      {searchVisible ? (
        <View className="bg-[#131420] border-b border-brdr-primary-dm px-4 pb-3">
          <SearchBar
            value={searchQuery}
            handleValueChange={setSearchQuery}
            placeholder={`Search ${selectedTab.toLowerCase()}...`}
            showCancelButton
            onCancel={() => {
              setSearchVisible(false);
              setSearchQuery('');
            }}
          />
        </View>
      ) : (
        <ChatProfileCompactHeader
          ref={compactMoreButtonRef}
          displayName={displayName}
          statusText={activeTabLengthText}
          onBack={handleBack}
          onSearchPress={openSearchFromCompactHeader}
          compactHeaderVisible={compactHeaderVisible}
          compactHeaderStyle={compactHeaderStyle}
          showSearchIcon={selectedTab !== 'Media'}
        />
      )}

      <Animated.ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        bounces={false}
        onScroll={scrollHandler}
        scrollEventThrottle={16}
      >
        <ChatProfileDetailContent
          onBack={handleBack}
          onShare={handleShare}
          displayAvatar={displayAvatar}
          displayName={displayName}
          statusText={statusText}
          tools={TOOLS}
          isMuted={isMuted}
          onActionPress={handleActionPress}
          moreButtonRef={moreButtonRef}
          muteButtonRef={muteButtonRef}
          UnmuteIcon={UnmuteIcon}
          tabs={TABS}
          selectedTab={selectedTab}
          onTabChange={setSelectedTab}
        >
          {renderContent()}
        </ChatProfileDetailContent>
      </Animated.ScrollView>

      <MoreMenuModal
        visible={moreMenuVisible}
        onClose={handleMoreMenuClose}
        onSelect={handleMoreMenuSelect}
        isGroupChat={false}
        position={moreMenuPosition}
        autoDeleteSubtitle={durationApiToDisplayLabel(autoDeleteSettings?.duration)}
        mediaVisibilitySubtitle={
          mediaVisibilityValue === 'default' ? 'Default (Yes)' : mediaVisibilityValue === 'yes' ? 'Yes' : 'No'
        }
        variant="profile"
      />

      <MediaVisibilityModal
        visible={mediaVisibilityModalVisible}
        onClose={() => setMediaVisibilityModalVisible(false)}
        currentValue={mediaVisibilityValue}
        onSelect={(value) => {
          setChatMediaVisibility(value);
          setMediaVisibilityValue(value);
        }}
      />

      <MuteDurationModal
        visible={muteModalVisible}
        onClose={handleMuteModalClose}
        onSelect={handleMuteOptionSelect}
      />

      <DatePicker
        modal
        open={isDateTimePickerVisible}
        date={mutePickerDate}
        onDateChange={setMutePickerDate}
        mode="datetime"
        minimumDate={new Date()}
        onConfirm={(date) => {
          handleMuteChat(date.toISOString());
          setIsDateTimePickerVisible(false);
        }}
        onCancel={handleDateTimePickerClose}
      />

      <ClearMessagesModal
        visible={clearMessagesModalVisible}
        onClose={() => setClearMessagesModalVisible(false)}
        onConfirm={handleClearMessages}
        displayName={displayName}
      />

      <GeneralModal
        isOpen={secretChatModalVisible}
        setIsOpen={setSecretChatModalVisible}
        title={`Are you sure you want to\nstart a secret chat with\n${displayName}?`}
        cancelText="Cancel"
        confirmText="Start"
        onCancel={() => setSecretChatModalVisible(false)}
        onConfirm={() => setSecretChatModalVisible(false)}
        confirmButtonColor="#FFFFFF"
      />

      <AutoDeleteModal
        visible={autoDeleteModalVisible}
        onClose={() => setAutoDeleteModalVisible(false)}
        selectedValue={selectedAutoDelete}
        onSelect={handleAutoDelete}
        containerStyle={{ height: Dimensions.get('window').height * 0.92 }}
      />

      <ForwardScreen
        visible={isShareModalVisible}
        onClose={() => setIsShareModalVisible(false)}
        onSend={(ids) => {
          console.log('[ChatProfileDetail] Share to contacts:', ids);
          setIsShareModalVisible(false);
        }}
        title="Share"
        showExternalShareRow
        shareUrl={profileShareUrl}
        contacts={shareableLoading ? null : (shareableContacts ?? [])}
      />

      <ImageView
        images={imageViewingImages}
        imageIndex={imageViewingIndex}
        visible={imageViewingVisible}
        onRequestClose={() => setImageViewingVisible(false)}
      />

      <ChatMediaViewerModal
        visible={chatMediaViewerVisible}
        onClose={() => setChatMediaViewerVisible(false)}
        items={chatMediaViewerItems}
        initialIndex={chatMediaViewerInitialIndex}
        onIndexChange={setChatMediaViewerInitialIndex}
      />
      {openingDocument ? <LoadingModal /> : null}
    </SafeAreaView>
  );
}

export default ChatProfileDetailScreen;
