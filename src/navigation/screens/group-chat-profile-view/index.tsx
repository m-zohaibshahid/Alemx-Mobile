import React, { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { View, StatusBar, Platform, Alert, Modal, Pressable, Text } from 'react-native';
import RNFS from 'react-native-fs';
import ImageView from 'react-native-image-viewing';
import { viewDocument } from '@react-native-documents/viewer';
import type { ViewStyle } from 'react-native';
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
import { getGroup, deleteGroup, leaveGroup } from 'services/chat/groups';
import { showErrorToast } from 'lib/utils/toast';
import { getUsersPresence } from 'services/chat/presence';
import useUser from 'store/user';
import { useLinkPreviews } from 'hooks/useLinkPreviews';
import { LinksList } from 'components/chat/organisms/links-list';
import { VoiceList } from 'components/chat/organisms/voice-list';
import { FilesList } from 'components/chat/organisms/files-list';
import { MediaList, type MediaListItem } from 'components/chat/organisms/media-list';
import { ChatMediaViewerModal } from 'components/chat/organisms/chat-media-viewer-modal';
import LoadingModal from 'components/modals/loading';
import { getMimeTypeFromFilename } from 'services/chat/media';
import { getViewerFileTypeForPlatform } from 'lib/utils/viewer-file-type';
import { useGroupProfileContent } from 'hooks/useProfileContent';
import { clearGroupProfileContentCache, type ProfileContentType } from 'services/chat/profile-content';
import type { LinkItem } from 'hooks/useLinkPreviews';
import { setAutoDelete, getAutoDelete, muteChat, unmuteChat, clearMessages } from 'services/chat/chats';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from 'store/redux/reelDataSlice';
import { removeChat, clearMessagesForChat, setGroupMembersForGroup } from 'store/redux/chatSlice';
import type { GroupMember } from 'services/chat/groups';
import GeneralModal from 'components/GeneralModal';
import { ClearMessagesModal } from 'components/chat/molecules/clear-messages-modal';
import { AutoDeleteModal, durationApiToDisplayLabel } from 'components/chat/molecules/auto-delete-modal';
import { MediaVisibilityModal } from 'components/chat/molecules/media-visibility-modal';
import { MoreMenuModal } from 'components/chat/molecules/more-menu-modal';
import { CustomDateTimePicker } from 'components/chat/molecules/custom-datetime-picker';
import { MuteDurationModal } from 'components/chat/molecules/mute-duration-modal';
import { ChatProfileCompactHeader } from 'components/chat/molecules/chat-profile-compact-header';
import SearchBar from 'components/ui/search-bar';
import { GroupProfileDetailContent } from 'components/chat/organisms/group-profile-detail-content';
import { GroupProfileMembersList } from 'components/chat/organisms/group-profile-members-list';
import type { GroupProfileTabType } from 'components/chat/molecules/group-profile-tabs';
import { ForwardScreen } from 'components/chat/organisms/forward-screen';
import { useShareableContacts } from 'hooks/useShareableContacts';
import { useFocusEffect } from '@react-navigation/native';
import changeNavigationBarColor from 'react-native-navigation-bar-color';
import {
  getChatMediaVisibility,
  setChatMediaVisibility,
  type ChatMediaVisibility,
} from 'lib/storage/chatMediaVisibilityStorage';

const COMPACT_HEADER_THRESHOLD = 200;
const COMPACT_HEADER_ANIMATION_RANGE = 60;

const TABS: GroupProfileTabType[] = ['Members', 'Media', 'Links', 'Voice', 'Files'];

type GroupMemberWithPresence = GroupMember & {
  status?: 'online' | 'offline' | 'away' | 'busy';
  lastSeen?: string;
};

function GroupChatProfileViewScreen({
  route,
  navigation,
}: RootStackScreenProps<'GroupChatProfileView'>) {
  const { groupId, chatId, groupName, groupAvatar, memberCount } = route.params || {};
  const { getChatMessages, getChat, updateChat, setAutoDeleteSettings, updateAutoDeleteSettings } = useChat();
  const moreButtonRef = useRef<View>(null);
  const compactMoreButtonRef = useRef<View>(null);
  const scrollOffsetsByTab = useRef<Record<string, number>>({});
  const selectedTabRef = useRef<GroupProfileTabType>('Members');
  const user = useUser((state) => state.user);

  const [selectedTab, setSelectedTab] = useState<GroupProfileTabType>('Members');
  const [moreMenuVisible, setMoreMenuVisible] = useState(false);
  const [moreMenuPosition, setMoreMenuPosition] = useState<{ x: number; y: number } | null>(null);
  const [groupMembersState, setGroupMembersState] = useState<GroupMemberWithPresence[]>([]);
  const [isLoadingMembers, setIsLoadingMembers] = useState(false);
  const [groupData, setGroupData] = useState<{ owner_id?: string; admin_ids?: string[] } | null>(null);
  const [clearMessagesModalVisible, setClearMessagesModalVisible] = useState(false);
  const [autoDeleteModalVisible, setAutoDeleteModalVisible] = useState(false);
  const [leaveGroupModalVisible, setLeaveGroupModalVisible] = useState(false);
  const [deleteGroupModalVisible, setDeleteGroupModalVisible] = useState(false);
  const [selectedAutoDelete, setSelectedAutoDelete] = useState<string>('off');
  const [compactHeaderVisible, setCompactHeaderVisible] = useState(false);
  const [muteModalVisible, setMuteModalVisible] = useState(false);
  const [isDateTimePickerVisible, setIsDateTimePickerVisible] = useState(false);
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

  const dispatch = useDispatch();
  const activeChatId = useMemo(() => groupId || chatId || '', [groupId, chatId]);

  const autoDeleteSettings = useSelector((state: RootState) =>
    activeChatId ? state.chat?.autoDeleteByGroup?.[activeChatId] : undefined
  );
  const membersFromRedux = useSelector((state: RootState) =>
    activeChatId ? state.chat?.groupMembersByGroup?.[activeChatId] : undefined
  );
  const hideMembers = useSelector((state: RootState) =>
    activeChatId ? state.chat?.permissionsByGroup?.[activeChatId]?.hide_members : undefined
  );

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
    if (!activeChatId) return;
    getAutoDelete(activeChatId)
      .then((res) => {
        if (res.success && res.duration !== undefined) {
          setAutoDeleteSettings({
            groupId: activeChatId,
            duration: res.duration,
            auto_delete_after: res.auto_delete_after,
          });
          setSelectedAutoDelete(durationApiToUi(res.duration));
        }
      })
      .catch(() => {});
  }, [activeChatId, setAutoDeleteSettings, durationApiToUi]);

  useEffect(() => {
    if (autoDeleteSettings?.duration !== undefined) {
      setSelectedAutoDelete(durationApiToUi(autoDeleteSettings.duration));
    }
  }, [autoDeleteSettings?.duration, durationApiToUi]);

  const chat = useMemo(() => (activeChatId ? getChat(activeChatId) : null), [activeChatId, getChat]);
  const groupDataFromChat = useMemo(() => {
    if (!chat?.ownerId && !chat?.adminIds?.length) return null;
    return { owner_id: chat.ownerId, admin_ids: chat.adminIds || [] };
  }, [chat?.ownerId, chat?.adminIds]);

  const displayName = useMemo(() => {
    if (chat?.name) return chat.name;
    if (groupName) return groupName;
    return 'Group Chat';
  }, [chat?.name, groupName]);

  const displayAvatar = useMemo(() => {
    if (chat?.avatar) return chat.avatar;
    if (groupAvatar) return groupAvatar;
    return '';
  }, [chat?.avatar, groupAvatar]);

  const memberCountDisplay = useMemo(() => {
    return (chat?.members && Array.isArray(chat.members) ? chat.members.length : undefined) ?? memberCount ?? 0;
  }, [memberCount, chat?.members]);

  const isMuted = useMemo(() => chat?.isMuted ?? false, [chat?.isMuted]);

console.log(membersFromRedux,'membersFromRedux');


  const groupMembers = useMemo((): GroupMemberWithPresence[] => {
    if (membersFromRedux && membersFromRedux.length > 0) {
      return membersFromRedux as GroupMemberWithPresence[];
    }
    return groupMembersState;
  }, [membersFromRedux, groupMembersState]);

  const sortedGroupMembers = useMemo(() => {
    if (!groupMembers.length) return [];
    const data = groupData || groupDataFromChat;
    const ownerId = data?.owner_id != null ? String(data.owner_id) : undefined;
    const adminIds = (data?.admin_ids || []).map((id: string) => String(id));
    const currentUserId = user?.id != null ? String(user.id) : null;

    const currentUser = groupMembers.filter((m) => String(m.user_id) === currentUserId);
    const admins = groupMembers.filter((m) => {
      if (String(m.user_id) === currentUserId) return false;
      const id = String(m.user_id);
      return id === ownerId || adminIds.some((aid) => aid === id);
    });
    admins.sort((a, b) => {
      if (String(a.user_id) === ownerId) return -1;
      if (String(b.user_id) === ownerId) return 1;
      return 0;
    });
    const isCurrentUserAdminOrOwner =
      currentUserId && (currentUserId === ownerId || adminIds.includes(currentUserId));
    if (hideMembers === true && !isCurrentUserAdminOrOwner) {
      return [...currentUser, ...admins];
    }
    const others = groupMembers.filter((m) => {
      const id = String(m.user_id);
      if (id === currentUserId) return false;
      return !admins.some((a) => String(a.user_id) === id);
    });
    others.sort((a, b) =>
      (a.username || '').localeCompare(b.username || '', undefined, { sensitivity: 'base' })
    );
    return [...currentUser, ...admins, ...others];
  }, [groupMembers, groupData, groupDataFromChat, user?.id, hideMembers]);

  const fetchGroupMembers = useCallback(async () => {
    if (!activeChatId) return;
    setIsLoadingMembers(true);
    try {
      const groupResponse = await getGroup(activeChatId);
      if (groupResponse.success && groupResponse.group) {
        setGroupData({
          owner_id: groupResponse.group.owner_id,
          admin_ids: groupResponse.group.admin_ids,
        });
        if (groupResponse.group.members) {
          const members = groupResponse.group.members;
          const memberIds = members.map((m) => m.user_id);
          updateChat(activeChatId, { members: memberIds });
          if (memberIds.length > 0) {
            try {
              const presenceResponse = await getUsersPresence(memberIds);
              const presenceMap = new Map(
                (presenceResponse.presence || []).map((p: any) => [p.user_id, p])
              );
              const membersWithPresence = members.map((member) => ({
                ...member,
                status: presenceMap.get(member.user_id)?.status,
                lastSeen: presenceMap.get(member.user_id)?.last_seen,
              }));
              setGroupMembersState(membersWithPresence);
              dispatch(setGroupMembersForGroup({ groupId: activeChatId, members: membersWithPresence }));
            } catch (presenceError) {
              console.error('Failed to fetch presence:', presenceError);
              setGroupMembersState(members);
              dispatch(setGroupMembersForGroup({ groupId: activeChatId, members }));
            }
          } else {
            setGroupMembersState(members);
            dispatch(setGroupMembersForGroup({ groupId: activeChatId, members }));
          }
        }
      }
    } catch (error) {
      console.error('Failed to fetch group members:', error);
    } finally {
      setIsLoadingMembers(false);
    }
  }, [activeChatId, dispatch, updateChat]);

  const membersFetchedForRef = useRef<string | null>(null);
  useEffect(() => {
    if (!activeChatId) return;
    if (membersFromRedux && membersFromRedux.length > 0) {
      setGroupData(groupDataFromChat || groupData);
      membersFetchedForRef.current = activeChatId;
      return;
    }
    if (membersFetchedForRef.current === activeChatId) return;
    membersFetchedForRef.current = activeChatId;
    fetchGroupMembers();
  }, [activeChatId, membersFromRedux?.length, fetchGroupMembers, groupDataFromChat, groupData]);

  const isOwnerOrAdmin = useMemo(() => {
    const data = groupData || groupDataFromChat;
    if (!user?.id || !data) return false;
    const currentUserId = user.id.toString();
    const isOwner = data.owner_id === currentUserId;
    const isAdmin = (data.admin_ids || []).some((id) => id.toString() === currentUserId);
    return isOwner || isAdmin;
  }, [user?.id, groupData, groupDataFromChat]);

  const formatLastSeen = useCallback((lastSeen: string | undefined): string => {
    if (!lastSeen) return 'Offline';
    try {
      const lastSeenDate = new Date(lastSeen);
      const now = new Date();
      const diffInMinutes = (now.getTime() - lastSeenDate.getTime()) / (1000 * 60);
      if (diffInMinutes < 1) return 'Just now';
      if (diffInMinutes < 60)
        return `Last seen ${Math.floor(diffInMinutes)} minute${Math.floor(diffInMinutes) === 1 ? '' : 's'} ago`;
      if (diffInMinutes < 1440) {
        const hours = Math.floor(diffInMinutes / 60);
        return `Last seen ${hours} hour${hours === 1 ? '' : 's'} ago`;
      }
      const days = Math.floor(diffInMinutes / 1440);
      return `Last seen ${days} day${days === 1 ? '' : 's'} ago`;
    } catch (error) {
      console.error('Error formatting last seen:', error);
      return 'Offline';
    }
  }, []);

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

  const { items: profileContentItems, loading: profileContentLoading } = useGroupProfileContent(
    activeChatId || undefined,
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

  const apiFiles = useMemo(() => {
    if (selectedTab !== 'Files' || !Array.isArray(profileContentItems)) return [];
    return profileContentItems
      .map((item: any) => {
        const ts = item.timestamp ?? item.created_at;
        const timestampMs = ts ? (typeof ts === 'string' ? new Date(ts).getTime() : Number(ts)) : 0;
        const mime = (item.mime_type ?? item.media_type ?? '').toLowerCase();
        const fileType: 'image' | 'video' | 'file' =
          mime === 'image' ? 'image' : mime === 'video' ? 'video' : 'file';
        const mediaUrl = item.media_url ?? item.file_url ?? item.url;
        return {
          id: item.message_id ?? item.media_id ?? item.id,
          chatId: item.chat_id ?? activeChatId ?? '',
          senderId: item.sender_id ?? item.senderId,
          senderName: item.sender_username ?? item.senderName,
          content: '',
          type: fileType,
          timestamp: timestampMs,
          isRead: false,
          isSent: false,
          isEdited: false,
          fileUrl: mediaUrl,
          fileName: item.file_name ?? item.fileName ?? 'File',
          fileSize: item.file_size ?? item.fileSize,
          thumbnailUrl: fileType === 'image' ? mediaUrl : item.thumbnail_url ?? undefined,
        };
      })
      .filter((f: any) => f.fileUrl);
  }, [selectedTab, profileContentItems, activeChatId]);

  const handleBack = useCallback(() => navigation.goBack(), [navigation]);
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
    return { opacity, transform: [{ translateY }] };
  });

  const handleEdit = useCallback(() => {
    navigation.navigate('GroupChatSettingsScreen', {
      groupId,
      chatId,
      groupName: displayName,
      groupAvatar: displayAvatar,
      memberCount: memberCountDisplay,
    });
  }, [navigation, groupId, chatId, displayName, displayAvatar, memberCountDisplay]);

  const handleMute = useCallback(() => {
    if (isMuted) handleUnmuteChat();
    else setMuteModalVisible(true);
  }, [isMuted]);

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
      if (response.success) updateChat(chatId, { isMuted: false });
      else console.error('❌ Failed to unmute chat:', response);
    } catch (error) {
      console.error('❌ Error unmuting chat:', error);
    }
  }, [chatId, updateChat]);

  const handleMuteOptionSelect = useCallback(
    (value: string) => {
      if (value === 'custom') {
        setMuteModalVisible(false);
        requestAnimationFrame(() => {
          setTimeout(() => setIsDateTimePickerVisible(true), 100);
        });
        return;
      }
      setMuteModalVisible(false);
      handleMuteChat(value);
    },
    [handleMuteChat]
  );

  const handleDateTimeConfirm = useCallback(
    (date: Date) => {
      handleMuteChat(date.toISOString());
      setIsDateTimePickerVisible(false);
    },
    [handleMuteChat]
  );

  const handleDateTimePickerClose = useCallback(() => setIsDateTimePickerVisible(false), []);
  const handleMuteModalClose = useCallback(() => {
    setMuteModalVisible(false);
    setIsDateTimePickerVisible(false);
  }, []);

  const handleMore = useCallback(() => {
    if (moreButtonRef.current) {
      (moreButtonRef.current as any).measureInWindow(
        (x: number, y: number, width: number, height: number) => {
          setMoreMenuPosition({ x: x + width / 2, y: y + height });
          setMoreMenuVisible(true);
        }
      );
    }
  }, []);

  const handleMoreMenuSelect = useCallback(
    (action: string) => {
      setMoreMenuVisible(false);
      setTimeout(() => {
        if (action === 'search') {
          navigation.navigate('Messages', {
            userId: undefined,
            chatId,
            userData: undefined,
            enableSearch: true,
          });
        } else if (action === 'share') {
          setIsShareModalVisible(true);
          ensureShareableLoaded();
        } else if (action === 'auto-delete') {
          setAutoDeleteModalVisible(true);
        } else if (action === 'media-visibility') {
          setMediaVisibilityModalVisible(true);
        } else if (action === 'clear-messages') {
          setClearMessagesModalVisible(true);
        } else if (action === 'leave-group') {
          setLeaveGroupModalVisible(true);
        } else if (action === 'delete-group') {
          setDeleteGroupModalVisible(true);
        }
      }, 150);
    },
    [navigation, chatId, ensureShareableLoaded]
  );

  const handleAddMembers = useCallback(() => {
    const memberIds = groupMembers.map((m) => m.user_id);
    navigation.navigate('AddUsers', { groupId, chatId, memberIds });
  }, [navigation, groupId, chatId, groupMembers]);

  const handleMemberPress = useCallback(
    (userId: string) => {
      (navigation as any).navigate('PublicProfile', {
        screen: 'Profile',
        params: { id: userId },
      });
    },
    [navigation]
  );

  const handleAutoDelete = useCallback(
    async (value: string) => {
      if (!activeChatId) return;
      setSelectedAutoDelete(value);
      const durationMap: Record<string, 'off' | '1d' | '1w' | '1m' | '3m' | '6m' | '1y'> = {
        off: 'off',
        '1day': '1d',
        '1week': '1w',
        '1month': '1m',
        '3months': '3m',
        '6months': '6m',
        '1year': '1y',
      };
      const apiDuration = durationMap[value] ?? 'off';
      try {
        const response = await setAutoDelete(activeChatId, { duration: apiDuration });
        if (response.success) {
          setAutoDeleteModalVisible(false);
          updateAutoDeleteSettings({
            groupId: activeChatId,
            duration: apiDuration,
            auto_delete_after: response.auto_delete_after,
          });
        }
      } catch (error) {
        console.error('Failed to set auto-delete:', error);
      }
    },
    [activeChatId, updateAutoDeleteSettings]
  );

  const handleClearMessages = useCallback(async () => {
    if (!activeChatId) return;
    try {
      const response = await clearMessages(activeChatId);
      if (response.success) {
        dispatch(clearMessagesForChat(activeChatId));
        clearGroupProfileContentCache(activeChatId);
        setClearMessagesModalVisible(false);
      }
    } catch (error) {
      console.error('Failed to clear messages:', error);
    }
  }, [activeChatId, dispatch]);

  const handleLeaveGroup = useCallback(async () => {
    if (!activeChatId) return;
    try {
      const response = await leaveGroup(activeChatId);
      if (response.success) {
        setLeaveGroupModalVisible(false);
        Alert.alert('Success', 'Group left successfully.', [
          {
            text: 'OK',
            onPress: () => {
              dispatch(removeChat(activeChatId));
              navigation.navigate('Chats');
            },
          },
        ]);
      }
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.error ||
        error?.response?.data?.message ||
        error?.message ||
        'Failed to leave group. Please try again.';
      console.error('Failed to leave group:', error);
      showErrorToast(errorMessage);
    } finally {
      setLeaveGroupModalVisible(false);
    }
  }, [activeChatId, dispatch, navigation]);

  const handleDeleteGroup = useCallback(async () => {
    if (!activeChatId) return;
    try {
      const response = await deleteGroup(activeChatId);
      if (response.success) {
        dispatch(removeChat(activeChatId));
        navigation.goBack();
      }
    } catch (error) {
      console.error('Failed to delete group:', error);
    } finally {
      setDeleteGroupModalVisible(false);
    }
  }, [activeChatId, dispatch, navigation]);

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
        await viewDocument(
          Platform.OS === 'android'
            ? { uri: fileUri, mimeType: viewerFileType, grantPermissions: 'read' }
            : { uri: fileUri, mimeType: viewerFileType }
        );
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
    (file: { fileUrl?: string; fileName?: string; id?: string; mime_type?: string } & Record<string, unknown>) => {
      const url = file.fileUrl ?? (file as { media_url?: string }).media_url;
      if (!url) {
        showErrorToast('File is not available');
        return;
      }
      const fileName = file.fileName ?? (file as { file_name?: string }).file_name ?? url.split('/').pop() ?? 'file';
      const mimeType = file.mime_type ?? getMimeTypeFromFilename(fileName) ?? 'application/octet-stream';
      const mime = mimeType.toLowerCase();
      if (mime.startsWith('image/')) {
        setImageViewingImages([{ uri: url }]);
        setImageViewingIndex(0);
        setImageViewingVisible(true);
        return;
      }
      if (mime.startsWith('video/')) {
        setChatMediaViewerItems([{ id: file.id ?? 'file', url, type: 'video' }]);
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
      searchVisible && searchQuery.trim() && (() => {
        switch (selectedTab) {
          case 'Members': return filteredSortedGroupMembers.length === 0;
          case 'Media': return filteredApiMediaItems.length === 0;
          case 'Links': return filteredApiLinks.length === 0;
          case 'Voice': return filteredApiVoiceMessages.length === 0;
          case 'Files': return filteredApiFiles.length === 0;
          default: return false;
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
      case 'Members':
        return (
          <GroupProfileMembersList
            members={filteredSortedGroupMembers}
            currentUserId={user?.id}
            groupData={groupData || groupDataFromChat}
            loading={isLoadingMembers}
            formatLastSeen={formatLastSeen}
            onMemberPress={handleMemberPress}
          />
        );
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

  const compactHeaderStatusText = useMemo(() => {
    switch (selectedTab) {
      case 'Members':
        return `${memberCountDisplay} ${memberCountDisplay === 1 ? 'member' : 'members'}`;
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
        return `${memberCountDisplay} ${memberCountDisplay === 1 ? 'member' : 'members'}`;
    }
  }, [selectedTab, memberCountDisplay, apiMediaItems, apiLinks.length, apiVoiceMessages.length, apiFiles.length]);

  const filteredSortedGroupMembers = useMemo(() => {
    if (!searchQuery.trim()) return sortedGroupMembers;
    const q = searchQuery.toLowerCase().trim();
    return sortedGroupMembers.filter((m) => {
      const username = m.username ?? '';
      const displayName = (m as { name?: string }).name ?? '';
      return username.toLowerCase().includes(q) || displayName.toLowerCase().includes(q);
    });
  }, [sortedGroupMembers, searchQuery]);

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
    return apiFiles.filter((f) => (f.fileName || '').toLowerCase().includes(q));
  }, [apiFiles, searchQuery]);

  const openSearchFromCompactHeader = useCallback(() => {
    setSearchVisible((v) => !v);
    if (searchVisible) setSearchQuery('');
  }, [searchVisible]);

  useFocusEffect(
    useCallback(() => {
      if (Platform.OS === 'android') {
        changeNavigationBarColor('#0b0d13', true);
        return () => changeNavigationBarColor('#0b0d13', true);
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
          statusText={compactHeaderStatusText}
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
        nestedScrollEnabled={selectedTab !== 'Media'}
        bounces={false}
        onScroll={scrollHandler}
        scrollEventThrottle={16}
      >
        <GroupProfileDetailContent
          onBack={handleBack}
          onEdit={handleEdit}
          displayAvatar={displayAvatar}
          displayName={displayName}
          memberCountDisplay={memberCountDisplay}
          showEditButton={isOwnerOrAdmin}
          isMuted={isMuted}
          onMute={handleMute}
          onMore={handleMore}
          moreButtonRef={moreButtonRef}
          showAddMembers={isOwnerOrAdmin}
          onAddMembers={handleAddMembers}
          tabs={TABS}
          selectedTab={selectedTab}
          onTabChange={setSelectedTab}
        >
          {renderContent()}
        </GroupProfileDetailContent>
      </Animated.ScrollView>

      <MoreMenuModal
        visible={moreMenuVisible}
        onClose={() => setMoreMenuVisible(false)}
        onSelect={handleMoreMenuSelect}
        position={moreMenuPosition}
        isGroupChat
        isOwnerOrAdmin={isOwnerOrAdmin}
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

      <ClearMessagesModal
        visible={clearMessagesModalVisible}
        onClose={() => setClearMessagesModalVisible(false)}
        onConfirm={handleClearMessages}
        displayName={displayName || 'this chat'}
      />

      <AutoDeleteModal
        visible={autoDeleteModalVisible}
        onClose={() => setAutoDeleteModalVisible(false)}
        selectedValue={selectedAutoDelete}
        onSelect={handleAutoDelete}
        containerStyle={
          {
            height: Platform.OS === 'ios' ? '92%' : '95%',
          } as ViewStyle
        }
      />

      <GeneralModal
        isOpen={leaveGroupModalVisible}
        setIsOpen={setLeaveGroupModalVisible}
        title="Leave Group\n\nAre you sure you want to leave this group? You will no longer receive messages from this group."
        onCancel={() => setLeaveGroupModalVisible(false)}
        onConfirm={handleLeaveGroup}
        confirmText="Leave"
        cancelText="Cancel"
      />

      <GeneralModal
        isOpen={deleteGroupModalVisible}
        setIsOpen={setDeleteGroupModalVisible}
        title="Delete Group\n\nAre you sure you want to delete this group? This action cannot be undone and all members will be removed."
        onCancel={() => setDeleteGroupModalVisible(false)}
        onConfirm={handleDeleteGroup}
        confirmText="Delete"
        cancelText="Cancel"
      />

      <MuteDurationModal
        visible={muteModalVisible}
        onClose={handleMuteModalClose}
        onSelect={handleMuteOptionSelect}
      />

      <ForwardScreen
        visible={isShareModalVisible}
        onClose={() => setIsShareModalVisible(false)}
        onSend={(ids) => {
          console.log('[GroupType] Share link to contacts:', ids);
          setIsShareModalVisible(false);
        }}
        title="Share"
        showExternalShareRow
        contacts={shareableLoading ? null : (shareableContacts ?? [])}
      />

      {!muteModalVisible && (
        <CustomDateTimePicker
          visible={isDateTimePickerVisible}
          onClose={handleDateTimePickerClose}
          onConfirm={handleDateTimeConfirm}
        />
      )}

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

export default GroupChatProfileViewScreen;
