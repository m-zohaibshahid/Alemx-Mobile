import React, { useState, useCallback, useMemo, useEffect } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Switch,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from 'store/redux/reelDataSlice';
import type { RootStackScreenProps } from 'types/navigation';
import { COLORS } from 'lib/colors';
import TextPrimary from 'components/typography/text-primary';
import TextSecondary from 'components/typography/text-secondary';
import IconButton from 'components/icon-button';
import { Avatar } from 'components/chat/atoms/avatar';
import ArrowLeftIcon from 'assets/svgs/back_white_arrow.svg';
import PlusIcon from 'assets/svgs/plus.svg';
import LinkIcon from 'assets/svgs/link-icon.svg';
import MinusCircleIcon from 'assets/svgs/minus-circle.svg';
import { getGroup, removeMembersFromGroup, getHideMembersSetting, updateHideMembersSetting } from 'services/chat/groups';
import { getUsersPresence } from 'services/chat/presence';
import type { GroupMember } from 'services/chat/groups';
import { InviteLinkModal } from 'components/chat/organisms/invite-link-modal';
import { useChat } from 'hooks/useChat';
import useUser from 'store/user';
import { addRemovedUsersToGroup, setGroupMembersForGroup, removeMemberFromGroup, updateGroupPermissions } from 'store/redux/chatSlice';
import { showSuccessToast, showErrorToast } from 'lib/utils/toast';

const CACHE_TTL_MS = 2 * 60 * 1000; // 2 minutes
type CachedMembers = Array<GroupMember & { status?: 'online' | 'offline' | 'away' | 'busy'; lastSeen?: string }>;
const groupMembersCache: Record<
  string,
  { members: CachedMembers; groupData: { owner_id?: string; admin_ids?: string[] }; fetchedAt: number }
> = {};

function GroupMembersScreen({
  route,
  navigation,
}: RootStackScreenProps<'GroupMembers'>) {
  const { groupId, chatId, forException } = route.params || {};
  const activeGroupId = groupId || chatId || '';
  const user = useUser(state => state.user);
  const dispatch = useDispatch();
  const { subscribeToWebSocket } = useChat();
  const [isEditMode, setIsEditMode] = useState(false);
  const [hideMembers, setHideMembers] = useState(false);
  const [groupMembersState, setGroupMembersState] = useState<Array<GroupMember & { status?: 'online' | 'offline' | 'away' | 'busy'; lastSeen?: string }>>([]);
  const [groupData, setGroupData] = useState<{ owner_id?: string; admin_ids?: string[] } | null>(null);
  const [isLoadingMembers, setIsLoadingMembers] = useState(false);
  const [inviteLinkModalVisible, setInviteLinkModalVisible] = useState(false);
  const [removingMemberId, setRemovingMemberId] = useState<string | null>(null);

  const membersFromRedux = useSelector((state: RootState) =>
    activeGroupId ? state.chat?.groupMembersByGroup?.[activeGroupId] : undefined
  );
  const chatFromRedux = useSelector((state: RootState) =>
    activeGroupId ? state.chat?.chats?.[activeGroupId] : undefined
  );
  const hideMembersFromRedux = useSelector((state: RootState) =>
    activeGroupId ? state.chat?.permissionsByGroup?.[activeGroupId]?.hide_members : undefined
  );
  const groupPermissions = useSelector((state: RootState) =>
    activeGroupId ? state.chat?.permissionsByGroup?.[activeGroupId] : undefined
  );

  const groupMembers = useMemo(() => {
    if (membersFromRedux && membersFromRedux.length > 0) {
      return membersFromRedux as Array<GroupMember & { status?: 'online' | 'offline' | 'away' | 'busy'; lastSeen?: string }>;
    }
    return groupMembersState;
  }, [membersFromRedux, groupMembersState]);

  useEffect(() => {
    if (hideMembersFromRedux !== undefined) {
      setHideMembers(!!hideMembersFromRedux);
    }
  }, [hideMembersFromRedux]);

  useEffect(() => {
    if (!activeGroupId || forException) return;
    getHideMembersSetting(activeGroupId)
      .then((res) => {
        if (res.success && res.hide_members !== undefined) {
          dispatch(updateGroupPermissions({ groupId: activeGroupId, hide_members: res.hide_members }));
        }
      })
      .catch(() => {});
  }, [activeGroupId, forException, dispatch]);

  const handleHideMembersToggle = useCallback(
    async (value: boolean) => {
      if (!activeGroupId) return;
      setHideMembers(value);
      try {
        const res = await updateHideMembersSetting(activeGroupId, { hide_members: value });
        if (res.success) {
          dispatch(updateGroupPermissions({ groupId: activeGroupId, hide_members: value }));
        } else {
          setHideMembers(!value);
          showErrorToast(res.message ?? 'Failed to update hide members');
        }
      } catch (error: any) {
        setHideMembers(!value);
        showErrorToast(error?.response?.data?.message ?? error?.message ?? 'Failed to update');
      }
    },
    [activeGroupId, dispatch]
  );

  const data = groupData || (chatFromRedux ? { owner_id: chatFromRedux.ownerId, admin_ids: chatFromRedux.adminIds } : null);
  const ownerId = data?.owner_id != null ? String(data.owner_id) : undefined;
  const adminIds = (data?.admin_ids || []).map((id: string) => String(id));
  const currentUserId = user?.id != null ? String(user.id) : null;
  const isCurrentUserAdminOrOwner = Boolean(
    currentUserId && (currentUserId === ownerId || adminIds.includes(currentUserId))
  );

  const sortedGroupMembers = useMemo(() => {
    if (!groupMembers.length) return [];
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
    const others = groupMembers.filter((m) => {
      const id = String(m.user_id);
      if (id === currentUserId) return false;
      return !admins.some((a) => String(a.user_id) === id);
    });
    others.sort((a, b) => (a.username || '').localeCompare(b.username || '', undefined, { sensitivity: 'base' }));
    return [...currentUser, ...admins, ...others];
  }, [groupMembers, ownerId, adminIds, currentUserId]);

  useEffect(() => {
    if (!activeGroupId) return;

    if (membersFromRedux && membersFromRedux.length > 0) {
      return;
    }

    const cached = groupMembersCache[activeGroupId];
    if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
      setGroupMembersState(cached.members);
      setGroupData(cached.groupData);
      dispatch(setGroupMembersForGroup({ groupId: activeGroupId, members: cached.members }));
      return;
    }

    const fetchGroupMembers = async () => {
      try {
        setIsLoadingMembers(true);
        const groupResponse = await getGroup(activeGroupId);

        if (groupResponse.success && groupResponse.group?.members) {
          const group = groupResponse.group;
          const groupDataPayload = { owner_id: group.owner_id, admin_ids: group.admin_ids || [] };
          setGroupData(groupDataPayload);
          const members = group.members;
          const memberIds = members.map(m => m.user_id);
          let membersToStore: CachedMembers;
          if (memberIds.length > 0) {
            try {
              const presenceResponse = await getUsersPresence(memberIds);
              if (presenceResponse.success && presenceResponse.presence) {
                const presenceMap = new Map(
                  presenceResponse.presence.map(p => [p.user_id, p])
                );
                membersToStore = members.map(member => ({
                  ...member,
                  status: presenceMap.get(member.user_id)?.status,
                  lastSeen: presenceMap.get(member.user_id)?.last_seen,
                }));
              } else {
                membersToStore = members;
              }
            } catch (presenceError) {
              console.error('Failed to fetch presence:', presenceError);
              membersToStore = members;
            }
          } else {
            membersToStore = members;
          }
          setGroupMembersState(membersToStore);
          dispatch(setGroupMembersForGroup({ groupId: activeGroupId, members: membersToStore }));
          groupMembersCache[activeGroupId] = {
            members: membersToStore,
            groupData: groupDataPayload,
            fetchedAt: Date.now(),
          };
        }
      } catch (error) {
        console.error('Failed to fetch group members:', error);
      } finally {
        setIsLoadingMembers(false);
      }
    };

    fetchGroupMembers();
  }, [activeGroupId, membersFromRedux?.length, dispatch]);

  // Listen for new_chat events (when members are added to the group)
  useEffect(() => {
    if (!activeGroupId) return;
    
    const unsubscribe = subscribeToWebSocket('new_chat', (event: any) => {
      if (event.type === 'new_chat' && event.group?.id === activeGroupId) {
        const group = event.group;
        if (group.owner_id != null || (group.admin_ids && group.admin_ids.length > 0)) {
          setGroupData({ owner_id: group.owner_id, admin_ids: group.admin_ids || [] });
        }
        if (group.members && Array.isArray(group.members)) {
          // Update member list with new members from the broadcast
          const memberIds = group.members.map((m: any) => m.user_id);
          const groupDataPayload = { owner_id: group.owner_id, admin_ids: group.admin_ids || [] };
          if (memberIds.length > 0) {
            // Get presence for updated member list
            getUsersPresence(memberIds)
              .then((presenceResponse) => {
                let membersToStore: CachedMembers;
                if (presenceResponse.success && presenceResponse.presence) {
                  const presenceMap = new Map(
                    presenceResponse.presence.map(p => [p.user_id, p])
                  );
                  membersToStore = group.members.map((member: any) => ({
                    ...member,
                    status: presenceMap.get(member.user_id)?.status,
                    lastSeen: presenceMap.get(member.user_id)?.last_seen,
                  }));
                } else {
                  membersToStore = group.members;
                }
                setGroupMembersState(membersToStore);
                dispatch(setGroupMembersForGroup({ groupId: activeGroupId, members: membersToStore }));
                groupMembersCache[activeGroupId] = {
                  members: membersToStore,
                  groupData: groupDataPayload,
                  fetchedAt: Date.now(),
                };
              })
              .catch(() => {
                setGroupMembersState(group.members);
                dispatch(setGroupMembersForGroup({ groupId: activeGroupId, members: group.members }));
                groupMembersCache[activeGroupId] = {
                  members: group.members,
                  groupData: groupDataPayload,
                  fetchedAt: Date.now(),
                };
              });
          }
        }
      }
    });

    return () => unsubscribe();
  }, [activeGroupId, subscribeToWebSocket, dispatch]);

  const formatLastSeen = useCallback((lastSeen: string | undefined): string => {
    if (!lastSeen) return 'Offline';
    try {
      const lastSeenDate = new Date(lastSeen);
      const now = new Date();
      const diffMs = now.getTime() - lastSeenDate.getTime();
      const diffMins = Math.floor(diffMs / (1000 * 60));
      const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

      if (diffMins < 1) {
        return 'Last seen just now';
      } else if (diffMins < 60) {
        return `Last seen ${diffMins} ${diffMins === 1 ? 'minute' : 'minutes'} ago`;
      } else if (diffHours < 24) {
        return `Last seen ${diffHours} ${diffHours === 1 ? 'hour' : 'hours'} ago`;
      } else if (diffDays < 7) {
        return `Last seen ${diffDays} ${diffDays === 1 ? 'day' : 'days'} ago`;
      } else {
        return 'Offline';
      }
    } catch {
      return 'Offline';
    }
  }, []);

  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleEdit = useCallback(() => {
    setIsEditMode(true);
  }, []);

  const handleSave = useCallback(() => {
    setIsEditMode(false);
    // TODO: Save changes
  }, []);

  const handleAddMembers = useCallback(() => {
    const memberIds = groupMembers.map((m) => m.user_id);
    navigation.navigate('AddUsers', {
      groupId,
      chatId,
      memberIds,
    });
  }, [navigation, groupId, chatId, groupMembers]);

  const handleInviteViaLink = useCallback(() => {
    setInviteLinkModalVisible(true);
  }, []);

  const handleRemoveMember = useCallback(
    async (userId: string) => {
      if (!activeGroupId || removingMemberId) return;
      setRemovingMemberId(userId);
      try {
        const response = await removeMembersFromGroup(activeGroupId, [userId]);
        if (response.success) {
          const member = groupMembers.find((m) => m.user_id === userId);
          if (member) {
            const removedBy = user?.username || user?.name || 'Admin';
            const removedAt = new Date().toISOString();
            dispatch(
              addRemovedUsersToGroup({
                groupId: activeGroupId,
                users: [
                  {
                    id: member.user_id,
                    name: member.username || 'Unknown',
                    avatar: member.userImage,
                    removedBy,
                    removedAt,
                  },
                ],
              })
            );
          }
          const updated = groupMembers.filter((m) => m.user_id !== userId);
          setGroupMembersState(updated);
          dispatch(setGroupMembersForGroup({ groupId: activeGroupId, members: updated }));
          dispatch(removeMemberFromGroup({ groupId: activeGroupId, userId }));
          if (groupMembersCache[activeGroupId]) {
            groupMembersCache[activeGroupId] = {
              ...groupMembersCache[activeGroupId],
              members: updated,
            };
          }
          showSuccessToast('Member removed successfully');
        } else {
          showErrorToast(response.message ?? 'Failed to remove member.');
        }
      } catch (error: any) {
        const msg =
          error?.response?.data?.message ||
          error?.response?.data?.error ||
          error?.message ||
          'Failed to remove member.';
        showErrorToast(msg);
      } finally {
        setRemovingMemberId(null);
      }
    },
    [activeGroupId, groupMembers, dispatch, user, removingMemberId]
  );

  const handleMemberPress = useCallback(
    (member: GroupMember & { status?: 'online' | 'offline' | 'away' | 'busy'; lastSeen?: string }) => {
      if (forException) {
        navigation.navigate('NewException', {
          groupId,
          chatId,
          member: {
            user_id: member.user_id,
            username: member.username || 'Unknown',
            userImage: member.userImage,
            status: member.status,
            lastSeen: member.lastSeen,
          },
        });
        return;
      }
      if (isEditMode) return;
      navigation.navigate('PublicProfile', {
        screen: 'Profile',
        params: {
          id: member.user_id,
        },
      });
    },
    [navigation, isEditMode, forException, groupId, chatId]
  );

  const memberCount = useMemo(() => groupMembers.length, [groupMembers]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bottomSheetBg} />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <IconButton onPress={handleBack}>
            <ArrowLeftIcon color="white" width={22} height={22} />
          </IconButton>
          <View style={styles.headerTitle}>
            <TextPrimary style={styles.headerTitleText} className="text-white">
              {forException ? 'Members' : `${memberCount} ${memberCount === 1 ? 'Member' : 'Members'}`}
            </TextPrimary>
          </View>
          {forException ? (
            <View style={{ width: 44 }} />
          ) : isEditMode ? (
            <TouchableOpacity onPress={handleSave} activeOpacity={0.7}>
              <TextPrimary style={styles.saveButton} className="text-white">
                Save
              </TextPrimary>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity onPress={handleEdit} activeOpacity={0.7}>
              <TextPrimary style={styles.editButton} className="text-white">
                Edit
              </TextPrimary>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {!forException && (
        <>
        {/* Hide members section */}
        <View style={styles.hideMembersContainer}>
          <View style={styles.hideMembersContent}>
            <View style={styles.hideMembersTextContainer}>
              <TextPrimary style={styles.hideMembersTitle} className="text-white">
                Hide members
              </TextPrimary>

            </View>
            <Switch
              value={hideMembers}
              onValueChange={handleHideMembersToggle}
              trackColor={{ false: '#FFFFFF1A', true: COLORS.primary }}
              thumbColor={hideMembers ? COLORS.white : '#FFFFFF66'}
            />
          </View>
        </View>
        <TextSecondary style={styles.hideMembersDescription}>
          Switch this on to hide the list of members in this group. Admins will remain visible.
        </TextSecondary>

        {/* Action buttons – admins/owners always see; regular members only when permission allows */}
        <View style={styles.groupSettingsContainer}>
          {(isCurrentUserAdminOrOwner || groupPermissions?.permissions?.add_members !== false) && (
            <TouchableOpacity
              style={styles.groupSettingItem}
              onPress={handleAddMembers}
              activeOpacity={0.7}
            >
              <View style={styles.groupSettingIcon}>
                <PlusIcon width={20} height={20} />
              </View>
              <View style={styles.groupSettingContent}>
                <TextPrimary style={{ fontSize: 16 }} className="text-white">
                  Add Members
                </TextPrimary>
              </View>
            </TouchableOpacity>
          )}
          {(isCurrentUserAdminOrOwner || groupPermissions?.permissions?.add_members !== false) &&
            (isCurrentUserAdminOrOwner || groupPermissions?.permissions?.invite_via_link !== false) && (
              <View style={styles.groupSettingDivider} />
            )}
          {(isCurrentUserAdminOrOwner || groupPermissions?.permissions?.invite_via_link !== false) && (
            <TouchableOpacity
              style={styles.groupSettingItem}
              onPress={handleInviteViaLink}
              activeOpacity={0.7}
            >
              <View style={styles.groupSettingIcon}>
                <LinkIcon width={20} height={20} color={COLORS.white} />
              </View>
              <View style={styles.groupSettingContent}>
                <TextPrimary style={{ fontSize: 16 }} className="text-white">
                  Invite via Link
                </TextPrimary>
              </View>
            </TouchableOpacity>
          )}
        </View>

        </>
        )}

        {/* Users section */}
        <TextSecondary style={styles.sectionHeading}>{forException ? 'MEMBERS' : 'USERS IN THIS GROUP'}</TextSecondary>

        {isLoadingMembers ? (
          <TextSecondary style={styles.emptyText}>
            Loading members...
          </TextSecondary>
        ) : groupMembers.length > 0 ? (

          <View style={styles.membersContainer}>
            {sortedGroupMembers.map((member, idx) => {
              const isOwnerMember = ownerId != null && String(member.user_id) === ownerId;
              const isAdminMember = adminIds.some((id) => id === String(member.user_id));
              const isCurrentUser = String(member.user_id) === String(user?.id);
              const canRemove = isEditMode && !isOwnerMember && !isCurrentUser;
              return (
                <React.Fragment key={member.user_id}>
                  <TouchableOpacity
                    style={styles.memberItem}
                    onPress={() => handleMemberPress(member)}
                    activeOpacity={0.7}
                    disabled={isEditMode && !forException}
                  >
                    {canRemove && !forException && (
                      <TouchableOpacity
                        style={styles.removeButton}
                        onPress={() => handleRemoveMember(member.user_id)}
                        activeOpacity={0.7}
                      >
                        <MinusCircleIcon width={20} height={20} color={COLORS.white} />
                      </TouchableOpacity>
                    )}
                    <Avatar
                      uri={member.userImage}
                      size={32}
                      name={member.username}
                    />
                    <View style={styles.memberInfo}>
                      <TextPrimary style={styles.memberName} className="text-white">
                        {String(member.user_id) === String(user?.id) ? 'You' : (member.username || 'Unknown')}
                      </TextPrimary>
                      <TextSecondary style={styles.memberStatus}>
                        {member.status === 'online'
                          ? 'Online'
                          : member.lastSeen
                            ? formatLastSeen(member.lastSeen)
                            : 'Offline'}
                      </TextSecondary>
                    </View>
                    {(isOwnerMember || isAdminMember) && (
                      <View style={styles.memberTag}>
                        <TextSecondary style={styles.memberTagText}>
                          {isOwnerMember ? 'Owner' : 'Admin'}
                        </TextSecondary>
                      </View>
                    )}
                  </TouchableOpacity>
                  {idx !== sortedGroupMembers.length - 1 && (
                    <View style={[styles.separator, isEditMode && styles.separatorEditMode]} />
                  )}
                </React.Fragment>
              );
            })}
          </View>
        ) : (
          <TextSecondary style={styles.emptyText}>
            No members to display
          </TextSecondary>
        )}
      </ScrollView>

      <Modal
        visible={removingMemberId != null}
        transparent
        animationType="fade"
        statusBarTranslucent
      >
        <View style={styles.loaderOverlay}>
          <ActivityIndicator size="large" color={COLORS.white} />
          <TextPrimary style={styles.loaderOverlayText}>Removing member...</TextPrimary>
        </View>
      </Modal>

      {/* Invite Link Modal */}
      <InviteLinkModal
        visible={inviteLinkModalVisible}
        onClose={() => setInviteLinkModalVisible(false)}
        groupId={groupId}
        chatId={chatId}
        onManageLinks={() => {
          setInviteLinkModalVisible(false);
          navigation.navigate('InviteLinks', {
            groupId,
            chatId,
          });
        }}
      />
    </SafeAreaView>
  );
}

export default GroupMembersScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bottomSheetBg,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitleText: {
    fontSize: 18,
    fontWeight: '600',
  },
  editButton: {
    fontSize: 16,
    fontWeight: '500',
  },
  saveButton: {
    fontSize: 16,
    fontWeight: '500',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  hideMembersContainer: {
    backgroundColor: '#181A2A',
    borderRadius: 12,
    padding: 16,
    marginTop: 16,
    marginBottom: 12,
  },
  hideMembersContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  hideMembersTextContainer: {
    flex: 1,
    marginRight: 16,
  },
  hideMembersTitle: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 4,
  },
  hideMembersDescription: {
    fontSize: 13,
    color: '#FFFFFF66',
    lineHeight: 18,
    marginBottom: 12,
    marginHorizontal: 12,
  },
  groupSettingsContainer: {
    marginVertical: 20,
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
  sectionHeading: {
    fontSize: 13,
    color: '#FFFFFFCC',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 16,
    marginBottom: 12,
  },
  memberItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12
  },
  removeButton: {
    width: 20,
    height: 20,
    borderRadius: 14,
    backgroundColor: '#FF8000',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  removeButtonPlaceholder: {
    width: 20,
    height: 20,
    marginRight: 12,
  },
  memberInfo: {
    flex: 1,
    marginLeft: 12,
  },
  memberName: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 4,
  },
  memberStatus: {
    fontSize: 13,
    color: '#FFFFFF99',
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
  separator: {
    height: 1,
    backgroundColor: '#FFFFFF0D',
  },
  separatorEditMode: {
    marginLeft: 84,
  },
  emptyText: {
    fontSize: 14,
    color: '#FFFFFF66',
    textAlign: 'center',
    marginTop: 20,
  },
  membersContainer: {
    backgroundColor: '#181A2A',
    borderRadius: 16,
  },
  loaderOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loaderOverlayText: {
    marginTop: 12,
    fontSize: 16,
    color: COLORS.white,
  },
});
