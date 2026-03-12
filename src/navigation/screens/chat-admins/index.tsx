import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from 'store/redux/reelDataSlice';
import { updateGroupAdminStatus } from 'store/redux/chatSlice';
import type { RootStackScreenProps } from 'types/navigation';
import { COLORS } from 'lib/colors';
import TextPrimary from 'components/typography/text-primary';
import TextSecondary from 'components/typography/text-secondary';
import IconButton from 'components/icon-button';
import { Avatar } from 'components/chat/atoms/avatar';
import ArrowLeftIcon from 'assets/svgs/back_white_arrow.svg';
import PlusIcon from 'assets/svgs/add-person.svg';
import MinusCircleIcon from 'assets/svgs/minus-circle.svg';
import { getGroup, demoteAdmin } from 'services/chat/groups';
import { getUsersPresence } from 'services/chat/presence';
import { showSuccessToast, showErrorToast } from 'lib/utils/toast';
import type { GroupMember } from 'services/chat/groups';
import useUser from 'store/user';

type CachedAdmin = GroupMember & { status?: 'online' | 'offline' | 'away' | 'busy'; lastSeen?: string };
const chatAdminsCache: Record<
  string,
  { adminMembers: CachedAdmin[]; groupData: { owner_id?: string; admin_ids?: string[] }; adminKey: string }
> = {};

function ChatAdminsScreen({
  route,
  navigation,
}: RootStackScreenProps<'ChatAdmins'>) {
  const { groupId, chatId } = route.params || {};
  const activeGroupId = groupId || chatId || '';
  const dispatch = useDispatch();
  const user = useUser(state => state.user);
  const [groupData, setGroupData] = useState<{ owner_id?: string; admin_ids?: string[] } | null>(null);
  const [adminMembers, setAdminMembers] = useState<Array<GroupMember & { status?: 'online' | 'offline' | 'away' | 'busy'; lastSeen?: string }>>([]);
  const [isLoadingAdmins, setIsLoadingAdmins] = useState(true);
  const [isEditMode, setIsEditMode] = useState(false);
  const [demoteOverlayVisible, setDemoteOverlayVisible] = useState(false);
  const [demoteLoading, setDemoteLoading] = useState(false);

  const membersFromRedux = useSelector((state: RootState) =>
    activeGroupId ? state.chat?.groupMembersByGroup?.[activeGroupId] : undefined
  );
  const chatFromRedux = useSelector((state: RootState) =>
    activeGroupId ? state.chat?.chats?.[activeGroupId] : undefined
  );
  const reduxAdminIds = chatFromRedux?.adminIds ?? [];
  const reduxOwnerId = chatFromRedux?.ownerId;

  const fetchGroupData = useCallback(async () => {
    if (!activeGroupId) return;

    setIsLoadingAdmins(true);
    try {
      const groupResponse = await getGroup(activeGroupId);
      if (groupResponse.success && groupResponse.group) {
        const groupDataPayload = {
          owner_id: groupResponse.group.owner_id,
          admin_ids: groupResponse.group.admin_ids || [],
        };
        setGroupData(groupDataPayload);

        const members = groupResponse.group.members;
        const adminIds = new Set([
          groupResponse.group.owner_id,
          ...(groupResponse.group.admin_ids || []),
        ].filter(Boolean));

        const admins = members.filter(m => adminIds.has(m.user_id));
        let adminsToStore: CachedAdmin[];

        if (admins.length > 0) {
          try {
            const memberIds = admins.map(m => m.user_id);
            const presenceResponse = await getUsersPresence(memberIds);
            const presenceMap = new Map(
              (presenceResponse.presence || []).map((p: any) => [p.user_id, p])
            );
            adminsToStore = admins.map(member => ({
              ...member,
              status: presenceMap.get(member.user_id)?.status,
              lastSeen: presenceMap.get(member.user_id)?.last_seen,
            }));
          } catch (error) {
            console.error('Failed to fetch presence:', error);
            adminsToStore = admins;
          }
        } else {
          adminsToStore = admins;
        }
        setAdminMembers(adminsToStore);

        const adminKey = [groupResponse.group.owner_id ?? '', ...(groupResponse.group.admin_ids || [])].sort().join(',');
        chatAdminsCache[activeGroupId] = {
          adminMembers: adminsToStore,
          groupData: groupDataPayload,
          adminKey,
        };
      }
    } catch (error) {
      console.error('Failed to fetch group data:', error);
    } finally {
      setIsLoadingAdmins(false);
    }
  }, [activeGroupId]);

  const currentReduxAdminKey = useMemo(
    () => [reduxOwnerId ?? '', ...reduxAdminIds].sort().join(','),
    [reduxOwnerId, reduxAdminIds.join(',')]
  );

  useEffect(() => {
    if (!activeGroupId) return;

    const cached = chatAdminsCache[activeGroupId];
    if (cached && cached.adminKey === currentReduxAdminKey) {
      setAdminMembers(cached.adminMembers);
      setGroupData(cached.groupData);
      setIsLoadingAdmins(false);
      return;
    }

    fetchGroupData();
  }, [activeGroupId, currentReduxAdminKey, fetchGroupData]);

  const prevReduxAdminKeyRef = useRef<string | null>(null);

  useEffect(() => {
    prevReduxAdminKeyRef.current = null;
  }, [activeGroupId]);

  // Refetch when admin list changes (admin_promoted / admin_demoted socket events update Redux)
  useEffect(() => {
    if (!activeGroupId) return;
    const key = currentReduxAdminKey;
    if (prevReduxAdminKeyRef.current === null) {
      prevReduxAdminKeyRef.current = key;
      return;
    }
    if (prevReduxAdminKeyRef.current !== key) {
      prevReduxAdminKeyRef.current = key;
      fetchGroupData();
    }
  }, [activeGroupId, currentReduxAdminKey, fetchGroupData]);

  const formatLastSeen = useCallback((lastSeen: string | undefined): string => {
    if (!lastSeen) return 'Offline';

    try {
      const lastSeenDate = new Date(lastSeen);
      const now = new Date();
      const diffInMinutes = (now.getTime() - lastSeenDate.getTime()) / (1000 * 60);

      if (diffInMinutes < 1) {
        return 'Just now';
      } else if (diffInMinutes < 60) {
        return `Last seen ${Math.floor(diffInMinutes)} minute${Math.floor(diffInMinutes) === 1 ? '' : 's'} ago`;
      } else if (diffInMinutes < 1440) {
        const hours = Math.floor(diffInMinutes / 60);
        return `Last seen ${hours} hour${hours === 1 ? '' : 's'} ago`;
      } else {
        const days = Math.floor(diffInMinutes / 1440);
        return `Last seen ${days} day${days === 1 ? '' : 's'} ago`;
      }
    } catch (error) {
      console.error('Error formatting last seen:', error);
      return 'Offline';
    }
  }, []);

  const isOwner = useMemo(() => {
    if (!user?.id || !groupData) return false;
    return String(groupData.owner_id) === String(user.id);
  }, [user?.id, groupData]);

  // Same order as group profile Members tab: current user first, then owner, then other admins by username
  const sortedAdminMembers = useMemo(() => {
    if (!adminMembers.length || !groupData) return adminMembers;
    const ownerId = groupData.owner_id != null ? String(groupData.owner_id) : undefined;
    const currentUserId = user?.id != null ? String(user.id) : null;
    const currentUser = adminMembers.filter((m) => String(m.user_id) === currentUserId);
    const owner = adminMembers.filter((m) => String(m.user_id) === ownerId && currentUserId !== ownerId);
    const otherAdmins = adminMembers.filter((m) => {
      const id = String(m.user_id);
      return id !== currentUserId && id !== ownerId;
    });
    otherAdmins.sort((a, b) => (a.username || '').localeCompare(b.username || '', undefined, { sensitivity: 'base' }));
    return [...currentUser, ...owner, ...otherAdmins];
  }, [adminMembers, groupData, user?.id]);

  const handleAddMembers = useCallback(() => {
    const currentAdminIds = adminMembers.map(m => m.user_id);
    navigation.navigate('AddUsers', {
      groupId: activeGroupId,
      chatId: activeGroupId,
      memberIds: currentAdminIds,
      mode: 'admin',
    });
  }, [navigation, activeGroupId, adminMembers]);

  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleEditPress = useCallback(() => {
    setIsEditMode(prev => !prev);
  }, []);

  const handleDemote = useCallback(
    (member: GroupMember & { status?: 'online' | 'offline' | 'away' | 'busy'; lastSeen?: string }) => {
      if (!activeGroupId) return;
      setDemoteOverlayVisible(true);
      setDemoteLoading(true);
      demoteAdmin(activeGroupId, member.user_id)
        .then(response => {
          if (response.success) {
            dispatch(updateGroupAdminStatus({ groupId: activeGroupId, userId: member.user_id, isAdmin: false }));
            showSuccessToast('Admin demoted successfully');
            const updated = adminMembers.filter(m => String(m.user_id) !== String(member.user_id));
            setAdminMembers(updated);
            if (chatAdminsCache[activeGroupId]) {
              const cached = chatAdminsCache[activeGroupId];
              const newAdminIds = (cached.groupData.admin_ids || []).filter(id => String(id) !== String(member.user_id));
              chatAdminsCache[activeGroupId] = {
                adminMembers: updated,
                groupData: { ...cached.groupData, admin_ids: newAdminIds },
                adminKey: [cached.groupData.owner_id ?? '', ...newAdminIds].sort().join(','),
              };
            }
          } else {
            showErrorToast(response.message || 'Failed to demote admin');
          }
        })
        .catch((error: any) => {
          const status = error?.response?.status;
          const serverMsg = error?.response?.data?.message || error?.response?.data?.error;
          const msg =
            status === 403
              ? serverMsg || 'Only the group owner can demote admins.'
              : serverMsg || error?.message || 'Failed to demote admin.';
          showErrorToast(msg);
        })
        .finally(() => {
          setDemoteLoading(false);
          setDemoteOverlayVisible(false);
        });
    },
    [activeGroupId, adminMembers, dispatch]
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.bottomSheetBg }} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bottomSheetBg} />

      <View className="flex-row items-center justify-between px-5 pt-5">
        <View className="flex-row items-center ">
          <IconButton onPress={handleBack}>
            <ArrowLeftIcon color="white" width={24} height={24} />
          </IconButton>
        </View>
        <TextPrimary style={{ fontSize: 20 }} className="text-white">Chat Admins</TextPrimary>
        <TouchableOpacity onPress={handleEditPress} activeOpacity={0.7}>
          <TextPrimary style={{ fontSize: 16 }} className="text-white">
            {isEditMode ? 'Done' : 'Edit'}
          </TextPrimary>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 20, paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
      >
        <TextSecondary style={{ fontSize: 13, color: '#FFFFFFCC', textTransform: 'uppercase', marginBottom: 16 }}>
          GROUP ADMINS
        </TextSecondary>

        {isLoadingAdmins ? (
          <View style={{ marginTop: '30%', justifyContent: 'center', alignItems: 'center' }}>
            <ActivityIndicator size="small" color={COLORS.primary} />
            <TextSecondary style={{ fontSize: 14, color: '#FFFFFF66', textAlign: 'center', marginTop: 10 }}>
              Loading admins...
            </TextSecondary>
          </View>
        ) : (
          <>
            <View style={styles.container}>
              {isOwner && (
                <>
                  <TouchableOpacity
                    style={styles.addMembersRow}
                    onPress={handleAddMembers}
                    activeOpacity={0.7}
                  >
                    <View style={{ width: 40, justifyContent: 'center', alignItems: 'center' }}>
                      <PlusIcon width={20} height={20} color={COLORS.white} />
                    </View>
                    <TextPrimary style={{ fontSize: 16, marginLeft: 12 }} className="text-white">
                      Add Members
                    </TextPrimary>
                  </TouchableOpacity>
                  <View style={styles.separator} />
                </>
              )}
              {sortedAdminMembers.length > 0 ? (
                sortedAdminMembers.map((member, idx) => {
                  const isOwnerMember = String(member.user_id) === String(groupData?.owner_id);
                  const isCurrentUser = String(member.user_id) === String(user?.id);
                  const canDemote = isEditMode && !isOwnerMember && !isCurrentUser;
                  return (
                    <React.Fragment key={member.user_id}>
                      <View style={styles.memberItem}>
                        {canDemote && (
                          <TouchableOpacity
                            style={styles.demoteButton}
                            onPress={() => handleDemote(member)}
                            activeOpacity={0.7}
                          >
                            <MinusCircleIcon width={20} height={20} color={COLORS.white} />
                          </TouchableOpacity>
                        )}
                        <TouchableOpacity
                          style={styles.memberRowContent}
                          onPress={() => {
                            if (!isEditMode) {
                              navigation.navigate('PublicProfile', {
                                screen: 'Profile',
                                params: { id: member.user_id },
                              });
                            }
                          }}
                          activeOpacity={0.7}
                          disabled={isEditMode}
                        >
                          <View style={{ width: 40, justifyContent: 'center', alignItems: 'center' }}>
                            <Avatar
                              uri={member.userImage}
                              size={32}
                              name={member.username}
                            />
                          </View>
                          <View style={styles.memberInfo}>
                            <TextPrimary style={{ fontSize: 16 }} className="text-white">
                              {isCurrentUser ? 'You' : (member.username || 'Unknown')}
                            </TextPrimary>
                            <TextSecondary style={{ marginTop: 2, color: '#FFFFFF99' }}>
                              {member.status === 'online' ? 'Online' : member.lastSeen ? formatLastSeen(member.lastSeen) : 'Offline'}
                            </TextSecondary>
                          </View>
                          <View style={styles.memberTag}>
                            <TextSecondary style={styles.memberTagText}>
                              {isOwnerMember ? 'Owner' : 'Admin'}
                            </TextSecondary>
                          </View>
                        </TouchableOpacity>
                      </View>
                      {idx !== sortedAdminMembers.length - 1 && <View style={styles.separator} />}
                    </React.Fragment>
                  );
                })
              ) : !isOwner ? (
                <TextSecondary style={{ fontSize: 14, color: '#FFFFFF66', textAlign: 'center', paddingVertical: 24 }}>
                  No admins to display
                </TextSecondary>
              ) : null}
            </View>

            <View style={{ paddingVertical: 20 }}>
              <TextSecondary style={{ fontSize: 13, color: '#FFFFFF99', lineHeight: 18 }}>
                You can add admins to help you manage your group.
              </TextSecondary>
            </View>
          </>
        )}
      </ScrollView>

      <Modal
        visible={demoteOverlayVisible}
        transparent
        animationType="fade"
        statusBarTranslucent
      >
        <View style={styles.demoteOverlay}>
          {demoteLoading && (
            <ActivityIndicator size="large" color={COLORS.white} />
          )}
        </View>
      </Modal>
    </SafeAreaView>
  );
}

export default ChatAdminsScreen;

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 0,
    marginBottom: 0,
    backgroundColor: '#181A2A',
    borderRadius: 16,
    overflow: 'hidden',
  },
  addMembersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  separator: {
    height: 1,
    backgroundColor: '#FFFFFF0D',
  },
  memberItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  demoteButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FF8000',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  demoteButtonPlaceholder: {
    width: 36,
    height: 36,
    marginRight: 12,
  },
  memberRowContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  memberInfo: {
    flex: 1,
    marginLeft: 12,
  },
  demoteOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  memberTag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#FFFFFF1A',
  },
  memberTagText: {
    fontSize: 12,
    color: '#FFFFFF99',
    fontFamily: 'Inter',
  },
});
