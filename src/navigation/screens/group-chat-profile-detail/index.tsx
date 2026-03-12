import React, { useState, useMemo, useCallback, useEffect } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  StyleSheet,
  TextInput,
  Modal,
  Pressable,
  Alert,
} from 'react-native';
import { launchCamera, launchImageLibrary, type Asset, type CameraOptions } from 'react-native-image-picker';
import { RESULTS, openSettings } from 'react-native-permissions';
import Toast from 'react-native-toast-message';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from 'lib/colors';
import TextPrimary from 'components/typography/text-primary';
import TextSecondary from 'components/typography/text-secondary';
import IconButton from 'components/icon-button';
import { Avatar } from 'components/chat/atoms/avatar';
import ArrowLeftIcon from 'assets/svgs/back_white_arrow.svg';
import LinkIcon from 'assets/svgs/link-icon.svg';
import KeyIcon from 'assets/svgs/key-icon.svg';
import ShieldIcon from 'assets/svgs/shield-icon.svg';
import MinusCircleIcon from 'assets/svgs/minus-circle.svg';

import EditIcon from 'assets/svgs/edit-icon.svg';
import UserGroupIcon from 'assets/svgs/user-group-icon.svg';
import GroupPeople3Icon from 'assets/svgs/group-people-3.svg';
import HeartIcon from 'assets/svgs/heart.svg';
import HistoryIcon from 'assets/svgs/history-icon.svg';
import ArrowRightIcon from 'assets/svgs/arrow-right-icon.svg';

import DeleteIcon from 'assets/svgs/deleteAccountIcon.svg';
import { useChat } from 'hooks/useChat';
import { deleteGroup, getGroup, getGroupReactionSettings, updateGroup } from 'services/chat/groups';
import { useDispatch, useSelector } from 'react-redux';
import { removeChat, updateGroupPermissions } from 'store/redux/chatSlice';
import type { RootState } from 'store/redux/reelDataSlice';
import { PhotoPickerActionSheet } from 'components/chat/molecules/photo-picker-action-sheet';
import { requestCameraPermission } from 'lib/utils/camera';
import { requestStoragePermission } from 'lib/utils/permissions';
import { IS_ANDROID } from 'lib/constants/platform';
import uploadMedia from 'services/upload/uploadMedia';
import type { RootStackScreenProps } from 'types/navigation';

function GroupChatSettingsScreen({
  route,
  navigation,
}: RootStackScreenProps<'GroupChatSettingsScreen'>) {
  const {
    groupId,
    chatId,
    groupName,
    groupAvatar,
    memberCount,
  } = route.params || {};
  const activeGroupId = groupId || chatId || '';
  const { getChat, updateChat } = useChat();
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch();
  const chat = useMemo(() => (activeGroupId ? getChat(activeGroupId) : null), [activeGroupId, getChat]);
  const chatHistorySubtitle = useMemo(() => {
    if (chat?.chat_history_visible === false) return 'Hidden';
    return 'Visible';
  }, [chat?.chat_history_visible]);
  const groupTypeSubtitle = useMemo(() => {
    if (chat?.isPublic === true) return 'Public';
    if (chat?.isPublic === false) return 'Private';
    return 'Private';
  }, [chat?.isPublic]);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [initialName, setInitialName] = useState('');
  const [initialDescription, setInitialDescription] = useState('');
  const [initialAvatar, setInitialAvatar] = useState('');
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editAvatar, setEditAvatar] = useState<string | Asset | undefined>('');
  const [isAvatarActionSheetVisible, setIsAvatarActionSheetVisible] = useState(false);
  const [isSavingGroupInfo, setIsSavingGroupInfo] = useState(false);


  const inviteLinkCount = useSelector((state: RootState) => {
    if (!activeGroupId) return 0;
    const links = state.chat?.inviteLinksByGroup?.[activeGroupId] ?? [];
    return links.length;
  });

  const membersFromRedux = useSelector((state: RootState) =>
    activeGroupId ? state.chat?.groupMembersByGroup?.[activeGroupId] ?? [] : []
  );

  const groupReactions = useSelector((state: RootState) =>
    activeGroupId ? state.chat?.permissionsByGroup?.[activeGroupId]?.reactions : undefined
  );

  const reactionsSubtitle = useMemo(() => {
    if (!groupReactions) return 'All reactions';
    if (!groupReactions.enabled || groupReactions.mode === 'NONE') return 'No reactions';
    if (groupReactions.mode === 'SOME') return 'Some reactions';
    return 'All reactions';
  }, [groupReactions]);

  useEffect(() => {
    if (!activeGroupId) return;
    if (
      chat?.chat_history_visible !== undefined &&
      chat?.isPublic !== undefined &&
      chat?.restrictSavingContent !== undefined
    ) {
      return;
    }
    getGroup(activeGroupId)
      .then((res) => {
        if (res.success && res.group) {
          const groupAny = res.group as any;
          const updates: any = {};
          if (groupAny.chat_history_visible !== undefined) {
            updates.chat_history_visible = groupAny.chat_history_visible;
          }
          if (groupAny.is_public !== undefined) {
            updates.isPublic = !!groupAny.is_public;
          }
          if (groupAny.restrict_saving_content !== undefined) {
            updates.restrictSavingContent = !!groupAny.restrict_saving_content;
          }
          if (groupAny.requires_approval !== undefined) {
            updates.requiresApproval = !!groupAny.requires_approval;
          }
          if (groupAny.slug !== undefined) {
            updates.slug = groupAny.slug;
          }
          if (Object.keys(updates).length > 0) {
            updateChat(activeGroupId, updates);
          }
        }
      })
      .catch(() => { });
  }, [activeGroupId, chat?.chat_history_visible, chat?.isPublic, chat?.restrictSavingContent, updateChat]);

  useEffect(() => {
    if (!activeGroupId) return;
    const name = groupName || chat?.name || 'Group Chat';
    const avatar = groupAvatar || chat?.avatar || '';
    const desc = chat?.description ?? '';
    if (initialName === '' && editName === '') {
      setInitialName(name);
      setEditName(name);
      setInitialAvatar(avatar);
      setEditAvatar(avatar);
      setInitialDescription(desc);
      setEditDescription(desc);
    }
  }, [activeGroupId, groupName, groupAvatar, chat?.name, chat?.avatar, chat?.description, initialName, editName]);

  useEffect(() => {
    if (!activeGroupId) return;
    getGroup(activeGroupId)
      .then((res) => {
        if (res.success && res.group) {
          const g = res.group;
          setInitialName(g.name ?? '');
          setInitialDescription(g.description ?? '');
          setInitialAvatar(g.avatar ?? '');
          setEditName(g.name ?? '');
          setEditDescription(g.description ?? '');
          setEditAvatar(g.avatar ?? '');
          updateChat(activeGroupId, {
            name: g.name,
            description: g.description ?? undefined,
            avatar: g.avatar ?? undefined,
          });
        }
      })
      .catch(() => { });
  }, [activeGroupId, updateChat]);

  useEffect(() => {
    if (!activeGroupId || groupReactions !== undefined) return;
    getGroupReactionSettings(activeGroupId)
      .then((res) => {
        if (res.success && res.settings) {
          dispatch(updateGroupPermissions({
            groupId: activeGroupId,
            reactions: {
              enabled: res.settings.reactions_enabled,
              mode: res.settings.reactions_mode,
              allowed_reactions: res.settings.allowed_reactions,
            },
          }));
        }
      })
      .catch(() => { });
  }, [activeGroupId, dispatch, groupReactions]);

  const displayName = useMemo(() => {
    if (groupName) return groupName;
    if (chat?.name) return chat.name;
    return 'Group Chat';
  }, [groupName, chat?.name]);

  const displayAvatar = useMemo(() => {
    if (groupAvatar) return groupAvatar;
    if (chat?.avatar) return chat.avatar;
    return '';
  }, [groupAvatar, chat?.avatar]);

  const memberCountDisplay = useMemo(() => {
    if (membersFromRedux.length > 0) return membersFromRedux.length;
    return memberCount ?? chat?.members?.length ?? 0;
  }, [membersFromRedux.length, memberCount, chat?.members?.length]);

  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleShare = useCallback(() => {
    // TODO: Implement share functionality
    console.log('Share pressed');
  }, []);

  const handleDeleteGroupPress = useCallback(() => {
    setDeleteModalVisible(true);
  }, []);

  const avatarDisplayUri = useMemo(() => {
    if (typeof editAvatar === 'string') return editAvatar || displayAvatar;
    if (editAvatar?.uri) return editAvatar.uri;
    return displayAvatar;
  }, [editAvatar, displayAvatar]);

  const hasGroupInfoChanges = useMemo(() => {
    const nameChanged = editName.trim() !== initialName.trim();
    const descriptionChanged = editDescription.trim() !== initialDescription.trim();
    const avatarChanged =
      typeof editAvatar === 'object' && editAvatar != null ||
      String(typeof editAvatar === 'string' ? editAvatar : '') !== String(initialAvatar || '');
    return nameChanged || descriptionChanged || avatarChanged;
  }, [editName, initialName, editDescription, initialDescription, editAvatar, initialAvatar]);

  const handleAvatarPress = useCallback(() => {
    setIsAvatarActionSheetVisible(true);
  }, []);

  const handleAvatarSelect = useCallback(async (type: 'camera' | 'gallery' | 'delete') => {
    setIsAvatarActionSheetVisible(false);
    if (type === 'delete') {
      setEditAvatar('');
      return;
    }
    try {
      if (type === 'camera' && IS_ANDROID) {
        await requestCameraPermission();
      }
      if (type === 'gallery') {
        const permissionResult = await requestStoragePermission();
        if (permissionResult && permissionResult !== RESULTS.GRANTED) {
          if (permissionResult === RESULTS.BLOCKED) {
            Alert.alert(
              'Permission Required',
              'Photo library permission is blocked. Please enable it in Settings to select images.',
              [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Open Settings', onPress: () => openSettings() },
              ]
            );
          } else {
            Toast.show({
              type: 'error',
              text1: 'Photo library permission is required to select images',
            });
          }
          return;
        }
      }
      const launchFunc = type === 'camera' ? launchCamera : launchImageLibrary;
      const result = await launchFunc({
        mediaType: 'photo',
        presentationStyle: 'fullScreen',
        quality: 0.8,
        maxWidth: 1024,
        maxHeight: 1024,
      } as CameraOptions);
      if (result.didCancel) return;
      if (result.errorCode) {
        Toast.show({
          type: 'error',
          text1: result.errorMessage || 'Failed to pick image',
        });
        return;
      }
      const firstFile = result?.assets?.[0];
      if (firstFile) setEditAvatar(firstFile);
    } catch (error) {
      console.error('Error picking image:', error);
      Toast.show({ type: 'error', text1: 'Failed to pick image' });
    }
  }, []);

  const handleSaveGroupInfo = useCallback(async () => {
    if (!activeGroupId || !hasGroupInfoChanges) return;
    const name = editName.trim();
    if (!name) {
      Alert.alert('Error', 'Group name is required.');
      return;
    }
    setIsSavingGroupInfo(true);
    try {
      const description = editDescription.trim();
      let avatarUrl: string | null = null;

      if (typeof editAvatar === 'object' && editAvatar != null && editAvatar.uri) {
        try {
          const response = await uploadMedia(
            {
              uri: editAvatar.uri,
              fileName: editAvatar.fileName || 'group-avatar.jpg',
              fileSize: editAvatar.fileSize || 0,
              type: editAvatar.type || 'image/jpeg',
              width: editAvatar.width,
              height: editAvatar.height,
            },
            'posts',
            false,
            {}
          );
          avatarUrl = response?.url ?? null;
        } catch (uploadError) {
          console.error('Failed to upload group avatar:', uploadError);
          Toast.show({
            type: 'error',
            text1: 'Failed to upload photo. Please try again.',
          });
          setIsSavingGroupInfo(false);
          return;
        }
      } else if (typeof editAvatar === 'string' && editAvatar.trim()) {
        avatarUrl = editAvatar.trim();
      }

      const response = await updateGroup(activeGroupId, {
        name: name || null,
        description: description || null,
        avatar: avatarUrl,
      });
      if (response?.success) {
        const savedAvatar = avatarUrl ?? undefined;
        updateChat(activeGroupId, {
          name: name || undefined,
          description: description || undefined,
          avatar: savedAvatar,
        });
        setInitialName(name || editName);
        setInitialDescription(description || editDescription);
        setInitialAvatar(savedAvatar || '');
        setEditAvatar(savedAvatar || '');
      } else {
        Alert.alert('Error', response?.message ?? 'Failed to update group.');
      }
    } catch (error: any) {
      const msg =
        error?.response?.data?.message ??
        error?.response?.data?.error ??
        error?.message ??
        'Failed to update group.';
      Alert.alert('Error', msg);
    } finally {
      setIsSavingGroupInfo(false);
    }
  }, [
    activeGroupId,
    hasGroupInfoChanges,
    editName,
    editDescription,
    editAvatar,
    updateChat,
  ]);

  const handleDeleteConfirm = useCallback(async () => {
    const activeChatId = groupId || chatId;
    if (!activeChatId) return;

    setIsDeleting(true);
    try {
      console.log('🗑️ Attempting to delete group:', activeChatId);
      const response = await deleteGroup(activeChatId);

      if (response && response.success) {
        dispatch(removeChat(activeChatId));
        console.log('✅ Group deleted successfully:', activeChatId);
        Alert.alert('Success', 'Group deleted successfully.');
        setDeleteModalVisible(false);
        navigation.goBack();
      } else {
        console.error('❌ Failed to delete group - API returned unsuccessful response:', response);
        Alert.alert('Error', 'Failed to delete group. Please try again.');
      }
    } catch (error: any) {
      const statusCode = error?.response?.status;
      const errorMessage = error?.response?.data?.message || error?.message || 'Unknown error';

      console.error('❌ Error deleting group:', {
        statusCode,
        errorMessage,
        groupId: activeChatId,
        error
      });

      if (statusCode === 403) {
        Alert.alert('Cannot Delete', errorMessage || 'Only the creator can delete the group.');
      } else if (statusCode === 404) {
        Alert.alert('Group Not Found', errorMessage || 'The group does not exist.');
      } else {
        Alert.alert('Error', errorMessage || 'Failed to delete group. Please try again.');
      }
    } finally {
      setIsDeleting(false);
    }
  }, [groupId, chatId, dispatch, navigation]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.bottomSheetBg }} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bottomSheetBg} />

      {/* Header */}


      <View style={{ flex: 1 }}>
        <ScrollView
          style={{ flex: 1 }}
          showsVerticalScrollIndicator={false}
        >
          <View
            style={{
              backgroundColor: COLORS.bottomSheetBg,
            }}
          >
            <View className="flex-row items-center justify-between px-5 pt-5">
              <View className="flex-row items-center flex-1">
                <IconButton onPress={handleBack}>
                  <ArrowLeftIcon color="white" width={22} height={22} />
                </IconButton>
              </View>
              {hasGroupInfoChanges && (
                <TouchableOpacity
                  onPress={handleSaveGroupInfo}
                  disabled={isSavingGroupInfo}
                  activeOpacity={0.7}
                  style={styles.saveButton}
                >
                  {isSavingGroupInfo ? (
                    <TextSecondary style={styles.saveButtonText}>Saving...</TextSecondary>
                  ) : (
                    <TextPrimary style={styles.saveButtonText}>Save</TextPrimary>
                  )}
                </TouchableOpacity>
              )}
            </View>
          </View>

          <View className="items-center mb-10">
            <View style={{ position: 'relative' }}>
              <Avatar
                uri={displayAvatar}
                Url={editAvatar as string | null}
                size={80}
                isGroup={true}
              />
              <TouchableOpacity
                style={styles.editAvatarButton}
                activeOpacity={0.7}
                onPress={handleAvatarPress}
              >
                <EditIcon width={12} height={12} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Group Name and Description */}
          <View style={styles.groupInfoContainer}>
            <TextInput
              style={styles.groupInfoInput}
              value={editName}
              onChangeText={setEditName}
              placeholder="Group name"
              placeholderTextColor="#FFFFFF33"
              editable={true}
            />
         
          </View>

          {/* Group Settings Sections */}
          {/* First Card: Group type, Chat history */}
          <View style={styles.groupSettingsContainer}>
            <GroupSettingItem
              icon={<UserGroupIcon width={20} height={44} color={COLORS.white} />}
              title="Group type"
              subtitle={groupTypeSubtitle}
              onPress={() => {
                navigation.navigate('GroupType', {
                  groupId,
                  chatId,
                });
              }}
            />
            <GroupSettingItem
              icon={<HistoryIcon width={20} height={44} color={COLORS.white} />}
              title="Chat history"
              subtitle={chatHistorySubtitle}
              onPress={() => {
                navigation.navigate('ChatHistory', {
                  groupId,
                  chatId,
                });
              }}
              isLast={true}
            />
          </View>

          {/* Second Card: Invite links, Reactions */}
          <View style={styles.groupSettingsContainer}>
            <GroupSettingItem
              icon={<LinkIcon width={20} height={20} color={COLORS.white} />}
              title="Invite links"
              subtitle={String(inviteLinkCount)}
              onPress={() => {
                navigation.navigate('InviteLinks', {
                  groupId,
                  chatId,
                });
              }}
            />
            <GroupSettingItem
              icon={<HeartIcon width={20} height={20} color={COLORS.white} />}
              title="Reactions"
              subtitle={reactionsSubtitle}
              onPress={() => {
                navigation.navigate('Reactions', {
                  groupId,
                  chatId,
                });
              }}
              isLast={true}
            />
          </View>

          {/* Third Card: Members, Permissions, Administrators, Removed users */}
          <View style={styles.groupSettingsContainer}>
            <GroupSettingItem
              icon={<GroupPeople3Icon width={20} height={20} color={COLORS.white} />}
              title="Members"
              subtitle={memberCountDisplay.toString()}
              onPress={() => {
                navigation.navigate('GroupMembers', {
                  groupId,
                  chatId,
                });
              }}
            />
            <GroupSettingItem
              icon={<KeyIcon width={20} height={20} color={COLORS.white} />}
              title="Permissions"
              onPress={() => {
                navigation.navigate('Permissions', {
                  groupId,
                  chatId,
                });
              }}
            />
            <GroupSettingItem
              icon={<ShieldIcon width={20} height={20} color={COLORS.white} />}
              title="Administrators"
              onPress={() => {
                navigation.navigate('ChatAdmins', {
                  groupId,
                  chatId,
                });
              }}
            />
            <GroupSettingItem
              icon={<MinusCircleIcon width={20} height={20} color={COLORS.white} />}
              title="Removed users"
              onPress={() => {
                navigation.navigate('RemovedUsers', {
                  groupId,
                  chatId,
                });
              }}
              isLast={true}
            />
          </View>

          {/* Delete Group Button */}
          <View style={styles.groupSettingsContainer}>
            <TouchableOpacity
              style={styles.deleteGroupButton}
              onPress={handleDeleteGroupPress}
              activeOpacity={0.7}
            >
              <View style={styles.groupSettingIcon}>
                <DeleteIcon width={20} height={20} />
              </View>
              <TextPrimary style={{ fontSize: 16, color: '#FF8000', }}>
                Delete group
              </TextPrimary>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>

      {/* Delete/Leave Group Confirmation Modal */}
      <Modal
        visible={deleteModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setDeleteModalVisible(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setDeleteModalVisible(false)}
        >
          <View style={[styles.modalContainer, { paddingBottom: insets.bottom }]}>
            {/* Options Group */}
            <View style={styles.modalOptionsGroup}>
              {/* Confirmation Text */}
              <TextPrimary style={styles.modalQuestionText}>
                Are you sure you want to delete this group?
              </TextPrimary>

              {/* Divider */}
              <View style={styles.modalDivider} />

              {/* Delete Button */}
              <TouchableOpacity
                style={styles.modalDeleteButton}
                onPress={handleDeleteConfirm}
                activeOpacity={0.7}
                disabled={isDeleting}
              >
                <TextPrimary style={styles.modalDeleteButtonText}>
                  Delete
                </TextPrimary>
              </TouchableOpacity>
            </View>

            {/* Cancel Button */}
            <TouchableOpacity
              style={styles.modalCancelButton}
              onPress={() => setDeleteModalVisible(false)}
              activeOpacity={0.7}
            >
              <TextPrimary style={styles.modalCancelButtonText}>
                Cancel
              </TextPrimary>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>

      <PhotoPickerActionSheet
        visible={isAvatarActionSheetVisible}
        onClose={() => setIsAvatarActionSheetVisible(false)}
        onSelect={handleAvatarSelect}
      />
    </SafeAreaView>
  );
}

// Group Setting Item Component
interface GroupSettingItemProps {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  onPress: () => void;
  isLast?: boolean;
}

function GroupSettingItem({ icon, title, subtitle, onPress, isLast = false }: GroupSettingItemProps) {
  return (
    <>
      <TouchableOpacity
        style={styles.groupSettingItem}
        onPress={onPress}
        activeOpacity={0.7}
      >
        <View style={styles.groupSettingIcon}>
          {icon}
        </View>
        <View style={styles.groupSettingContent}>
          <TextPrimary style={{ fontSize: 16, }} className="text-white">
            {title}
          </TextPrimary>
          {subtitle && (
            <TextSecondary style={{ fontSize: 13, marginTop: 2, color: '#FFFFFF99' }}>
              {subtitle}
            </TextSecondary>
          )}
        </View>
        <View style={styles.arrowRightContainer}>
          <ArrowRightIcon width={20} height={20} />
        </View>
      </TouchableOpacity>
      {!isLast && <View style={styles.groupSettingDivider} />}
    </>
  );
}

export default GroupChatSettingsScreen;

const styles = StyleSheet.create({
  saveButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    minWidth: 56,
    alignItems: 'flex-end',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  groupInfoInput: {
    paddingHorizontal: 16,
    fontSize: 16,
    color: '#fff',
    padding: 0,
    margin: 0,
    fontFamily: 'Inter',
    paddingVertical: 10,
  },
  descriptionInput: {
    minHeight: 60,
    textAlignVertical: 'top',
  },
  editAvatarButton: {
    position: 'absolute',
    bottom: -2,
    right: -5,
    width: 30,
    height: 30,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 4,
    borderColor: COLORS.bottomSheetBg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  groupInfoContainer: {
    backgroundColor: '#181A2A',
    marginHorizontal: 16,
    marginBottom: 30,
    borderRadius: 16,
    paddingVertical: 12,
    justifyContent: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: '#2C2E3C',
    marginVertical: 12,
    width: '100%',
  },
  descriptionField: {
    paddingVertical: 0,
    paddingHorizontal: 0,
  },
  groupSettingsContainer: {
    marginHorizontal: 16,
    marginBottom: 30,
    backgroundColor: '#181A2A',
    borderRadius: 16,
    overflow: 'hidden',
  },
  groupSettingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  groupSettingDivider: {
    height: 1,
    backgroundColor: '#FFFFFF0D',
  },
  groupSettingIcon: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  groupSettingContent: {
    flex: 1,
  },
  arrowRightContainer: {
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  arrowRightTriangle: {
    width: 0,
    height: 0,
    backgroundColor: 'transparent',
    borderStyle: 'solid',
    borderTopWidth: 5,
    borderBottomWidth: 5,
    borderRightWidth: 0,
    borderLeftWidth: 8,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    borderRightColor: 'transparent',
  },
  deleteGroupButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 10,
    width: '100%',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    paddingHorizontal: 12,
    paddingBottom: 12,
  },
  modalOptionsGroup: {
    backgroundColor: '#2F3142E5',
    borderRadius: 14,
    overflow: 'hidden',
    paddingTop: 24,
    paddingBottom: 16,
  },
  modalQuestionText: {
    fontSize: 16,
    color: '#FFFFFF99',
    textAlign: 'center',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  modalDivider: {
    height: 1,
    backgroundColor: '#FFFFFF1A',
    marginHorizontal: 16,
    marginBottom: 16,
  },
  modalDeleteButton: {
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  modalDeleteButtonText: {
    fontSize: 20,
    color: '#FF8000',
    fontWeight: '500',
  },
  modalCancelButton: {
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#2F3142E5',
    borderRadius: 14,
    marginTop: 8,
  },
  modalCancelButtonText: {
    fontSize: 20,
    color: COLORS.white,
    fontWeight: '600',
  },
});
