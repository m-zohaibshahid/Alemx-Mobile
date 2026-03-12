import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { View, SectionList, StyleSheet, TouchableOpacity, Text, ActivityIndicator, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch } from 'react-redux';
import type { RootStackScreenProps } from 'types/navigation';
import { COLORS } from 'lib/colors';
import TextPrimary from 'components/typography/text-primary';
import SearchBar from 'components/ui/search-bar';
import IconButton from 'components/icon-button';
import CloseIcon from 'assets/svgs/close-circle.svg';
import MinusCircleIcon from 'assets/svgs/minus-circle.svg';
import { ContactItem } from 'components/chat/molecules/contact-item';
import { SectionHeader } from 'components/chat/molecules/section-header';
import { AlphabeticalIndex } from 'components/chat/organisms/alphabetical-index';
import { searchUsers, type ChatUser } from 'services/chat';
import { getGroup, addMembersToGroup, removeMembersFromGroup, type GroupMember } from 'services/chat/groups';
import { useChatSync } from 'hooks/useChatSync';
import useUser from 'store/user';
import { addRemovedUsersToGroup, addMemberToGroup, addGroupMembersWithDetails } from 'store/redux/chatSlice';
import { showSuccessToast, showErrorToast } from 'lib/utils/toast';
import type { Contact } from 'navigation/screens/new-message/dummy-contacts';

const CACHE_TTL_MS = 2 * 60 * 1000; 
let addUsersListCache: { fetchedAt: number; users: Contact[] } | null = null;
const addUsersMembersCache: Record<
  string,
  { fetchedAt: number; contacts: Contact[] }
> = {};

interface SectionData {
  title: string;
  data: Contact[];
}

function AddUsersScreen({
  route,
  navigation,
}: RootStackScreenProps<'AddUsers'>) {
  const {
    groupId,
    chatId,
    memberIds: existingMemberIds = [],
    mode = 'add',
    removedUserIds = [],
  } = route.params || {};
  const { isSynced } = useChatSync();
  const isRemoveMode = mode === 'remove';
  const isAdminMode = mode === 'admin';
  const dispatch = useDispatch();
  const user = useUser((s) => s.user);
  const activeGroupId = groupId || chatId;

  const [searchText, setSearchText] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [users, setUsers] = useState<Contact[]>([]);
  const [searchResults, setSearchResults] = useState<Contact[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddingMembers, setIsAddingMembers] = useState(false);
  const [isRemovingMembers, setIsRemovingMembers] = useState(false);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isMountedRef = useRef(true);
  const initialLoadRef = useRef<Promise<Contact[]> | null>(null);
  const sectionListRef = useRef<SectionList<Contact, SectionData>>(null);
  const removedUserIdsRef = useRef<string[]>(removedUserIds || []);
  removedUserIdsRef.current = removedUserIds || [];
  const addModeLoadStartedRef = useRef(false);

  const memberIdsSet = useMemo(() => {
    const ids = existingMemberIds ?? [];
    return new Set(Array.isArray(ids) ? ids : []);
  }, [Array.isArray(existingMemberIds) ? existingMemberIds.join(',') : '']);

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
      addModeLoadStartedRef.current = false;
    };
  }, []);

  const convertUserToContact = useCallback((user: ChatUser): Contact => {
    return {
      id: String(user.id),
      name: user.name || user.username || user.nickname || 'Unknown User',
      avatar: user.avatar || '',
      status: 'offline',
      lastSeen: undefined,
    };
  }, []);

  const convertMemberToContact = useCallback(
    (member: GroupMember): Contact => {
      return {
        id: String(member.user_id),
        name: member.username || 'Unknown User',
        avatar: member.userImage || '',
        status: 'offline',
        lastSeen: undefined,
      };
    },
    []
  );

  const loadUsers = useCallback(
    async (searchQuery?: string) => {
      const query = searchQuery?.trim() || '';
      if (!isSynced) return;

      if (isMountedRef.current) setIsLoading(true);
      try {
        if (isRemoveMode || isAdminMode) {
          // In remove or admin mode, load group members
          const activeId = groupId || chatId;
          if (!activeId) {
            if (isMountedRef.current) setIsLoading(false);
            return;
          }
          const groupResponse = await getGroup(activeId);
          if (groupResponse.success && groupResponse.group?.members) {
            const members = groupResponse.group.members;
            let availableMembers = members;

            if (isRemoveMode) {
              const removedSetLocal = new Set(removedUserIdsRef.current || []);
              const currentUserId = user?.user_id ?? user?.id;
              const ownerId = groupResponse.group.owner_id;
              availableMembers = members.filter((m) => {
                if (removedSetLocal.has(m.user_id)) return false;
                if (currentUserId != null && String(m.user_id) === String(currentUserId)) return false;
                if (ownerId != null && String(m.user_id) === String(ownerId)) return false;
                return true;
              });
              const allRemoveable = members.filter((m) => {
                if (currentUserId != null && String(m.user_id) === String(currentUserId)) return false;
                if (ownerId != null && String(m.user_id) === String(ownerId)) return false;
                return true;
              });
              if (!query && isMountedRef.current && activeId) {
                addUsersMembersCache[`remove-${activeId}`] = {
                  fetchedAt: Date.now(),
                  contacts: allRemoveable.map(convertMemberToContact),
                };
              }
            } else if (isAdminMode) {
              const adminSet = new Set([
                groupResponse.group.owner_id,
                ...(groupResponse.group.admin_ids || []),
              ].filter(Boolean));
              availableMembers = members.filter((m) => !adminSet.has(m.user_id));
              if (!query && isMountedRef.current && activeId) {
                addUsersMembersCache[`admin-${activeId}`] = {
                  fetchedAt: Date.now(),
                  contacts: availableMembers.map(convertMemberToContact),
                };
              }
            }

            const contacts = availableMembers.map(convertMemberToContact);
            if (!query) {
              if (isMountedRef.current) setUsers(contacts);
            } else {
              // Filter by search query
              const filtered = contacts.filter((c) =>
                c.name.toLowerCase().includes(query.toLowerCase())
              );
              if (isMountedRef.current) setSearchResults(filtered);
            }
          }
        } else {
          // In add mode, load all users (existing behavior)
          const promise: Promise<Contact[]> = !query
            ? (initialLoadRef.current ??
              (initialLoadRef.current = (async () => {
                const response = await searchUsers({
                  search: undefined,
                  limit: 100,
                  offset: 0,
                });
                if (response.success && response.users) {
                  return response.users.map(convertUserToContact);
                }
                return [];
              })()))
            : (async () => {
                const response = await searchUsers({
                  search: query || undefined,
                  limit: 100,
                  offset: 0,
                });
                if (response.success && response.users) {
                  return response.users.map(convertUserToContact);
                }
                return [];
              })();

          const contacts = await promise;
          if (!query) {
            addUsersListCache = { fetchedAt: Date.now(), users: contacts };
            if (isMountedRef.current) {
              setUsers(contacts);
            }
            initialLoadRef.current = null;
          } else if (isMountedRef.current) {
            setSearchResults(contacts);
          }
        }
      } catch (error) {
        console.error('Failed to load users:', error);
      } finally {
        if (isMountedRef.current) setIsLoading(false);
      }
    },
    [
      isSynced,
      convertUserToContact,
      convertMemberToContact,
      isRemoveMode,
      isAdminMode,
      groupId,
      chatId,
      user?.user_id,
      user?.id,
    ]
  );

  const removedUserIdsKey = (removedUserIds || []).join(',');
  const removedSet = useMemo(() => new Set(removedUserIds || []), [removedUserIdsKey]);

  useEffect(() => {
    const activeId = groupId || chatId;
    const now = Date.now();

    if (!isRemoveMode && !isAdminMode) {
      if (addUsersListCache && now - addUsersListCache.fetchedAt < CACHE_TTL_MS) {
        setUsers(addUsersListCache.users);
        setIsLoading(false);
        return;
      }
      if (!isSynced) return;
      if (addModeLoadStartedRef.current) {
        return;
      }
      addModeLoadStartedRef.current = true;
    } else {
      if ((!groupId || !chatId)) return;
      const cacheKey = isRemoveMode ? `remove-${activeId}` : `admin-${activeId}`;
      const cached = addUsersMembersCache[cacheKey];
      if (cached && now - cached.fetchedAt < CACHE_TTL_MS) {
        if (isRemoveMode) {
          const filtered = cached.contacts.filter((c) => !removedSet.has(c.id));
          setUsers(filtered);
        } else {
          setUsers(cached.contacts);
        }
        setIsLoading(false);
        return;
      }
      if (!isSynced) return;
    }

    loadUsers();
  }, [isSynced, loadUsers, isRemoveMode, isAdminMode, groupId, chatId, removedUserIdsKey, removedSet]);

  useEffect(() => {
    if (!isSynced) return;
    if ((isRemoveMode || isAdminMode) && (!groupId || !chatId)) return;
    const trimmed = searchText.trim();
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    if (!trimmed) {
      setSearchResults([]);
      if (isRemoveMode || isAdminMode) {
        loadUsers();
      }
      return;
    }
    searchTimeoutRef.current = setTimeout(() => loadUsers(trimmed), 500);
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
        searchTimeoutRef.current = null;
      }
    };
  }, [searchText, isSynced, loadUsers, isRemoveMode, isAdminMode, groupId, chatId, removedUserIdsKey]);

  const displayUsers = useMemo(() => {
    const list = searchText.trim() ? searchResults : users;
    if (isRemoveMode || isAdminMode) {
      return list;
    }
    // In add mode, exclude existing members
    return list.filter((c) => !memberIdsSet.has(c.id));
  }, [searchText, searchResults, users, memberIdsSet, isRemoveMode, isAdminMode]);

  const groupedSections = useMemo(() => {
    const grouped: Record<string, Contact[]> = {};
    displayUsers.forEach((contact) => {
      const firstLetter = contact.name[0]?.toUpperCase() ?? '#';
      const letter = /[A-Z]/.test(firstLetter) ? firstLetter : '#';
      if (!grouped[letter]) grouped[letter] = [];
      grouped[letter].push(contact);
    });
    Object.keys(grouped).forEach((letter) => {
      grouped[letter].sort((a, b) => a.name.localeCompare(b.name));
    });
    return Object.keys(grouped)
      .sort((a, b) => {
        if (a === '#') return 1;
        if (b === '#') return -1;
        return a.localeCompare(b);
      })
      .map((letter) => ({ title: letter, data: grouped[letter] }));
  }, [displayUsers]);

  const sections = useMemo(
    () => groupedSections.map((s) => s.title),
    [groupedSections]
  );

  const handleClose = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleContactPress = useCallback((contact: Contact) => {
    if (isAdminMode) {
      navigation.replace('AddAdmin', {
        groupId: activeGroupId,
        chatId: activeGroupId,
        member: {
          user_id: contact.id,
          username: contact.name,
          userImage: contact.avatar,
          status: contact.status as any,
          lastSeen: contact.lastSeen,
        },
      });
    } else {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        if (next.has(contact.id)) next.delete(contact.id);
        else next.add(contact.id);
        return next;
      });
    }
  }, [isAdminMode, navigation, activeGroupId]);

  const handleNext = useCallback(async () => {
    if (selectedIds.size === 0) return;
    const ids = Array.from(selectedIds);
    if (!activeGroupId) return;

    if (isRemoveMode) {
      setIsRemovingMembers(true);
      try {
        const response = await removeMembersFromGroup(activeGroupId, ids);
        if (response.success) {
          const listInRemoveMode = searchText.trim() ? searchResults : users;
          const selectedContacts = listInRemoveMode.filter((u) => selectedIds.has(u.id));
          const removedBy = user?.username || user?.name || 'Admin';
          const removedAt = new Date().toISOString();
          dispatch(
            addRemovedUsersToGroup({
              groupId: activeGroupId,
              users: selectedContacts.map((c) => ({
                id: c.id,
                name: c.name || 'Unknown',
                avatar: c.avatar,
                removedBy,
                removedAt,
              })),
            })
          );
          showSuccessToast('Members removed successfully');
          navigation.goBack();
        } else {
          showErrorToast(response.message ?? 'Failed to remove members.');
        }
      } catch (error: any) {
        const msg =
          error?.response?.data?.message ??
          error?.response?.data?.error ??
          error?.message ??
          'Failed to remove members.';
        showErrorToast(msg);
      } finally {
        setIsRemovingMembers(false);
      }
      return;
    }

    setIsAddingMembers(true);
    try {
      const response = await addMembersToGroup(activeGroupId, ids);
      if (response.success) {
        ids.forEach((userId) => {
          dispatch(addMemberToGroup({ groupId: activeGroupId, userId }));
        });
        const selectedContacts = (searchText.trim() ? searchResults : users).filter((c) => selectedIds.has(c.id));
        if (selectedContacts.length > 0) {
          dispatch(
            addGroupMembersWithDetails({
              groupId: activeGroupId,
              members: selectedContacts.map((c) => ({
                user_id: c.id,
                username: c.name || 'Unknown',
                userImage: c.avatar,
              })),
            })
          );
        }
        showSuccessToast('Members added successfully');
        navigation.goBack();
      } else {
        showErrorToast(response.message ?? 'Failed to add members.');
      }
    } catch (error: any) {
      const msg =
        error?.response?.data?.message ??
        error?.response?.data?.error ??
        error?.message ??
        'Failed to add members.';
      showErrorToast(msg);
    } finally {
      setIsAddingMembers(false);
    }
  }, [selectedIds, activeGroupId, groupId, chatId, navigation, isRemoveMode, users, searchResults, searchText, dispatch, user]);

  const handleLetterPress = useCallback(
    (letter: string) => {
      const sectionIndex = groupedSections.findIndex((s) => s.title === letter);
      if (sectionIndex >= 0 && sectionListRef.current) {
        try {
          sectionListRef.current.scrollToLocation({
            sectionIndex,
            itemIndex: 0,
            viewOffset: 0,
            viewPosition: 0,
          });
        } catch (e) {
          // ignore
        }
      }
    },
    [groupedSections]
  );

  const hasSelection = selectedIds.size > 0;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header: X, Add Users, Next */}
      <View style={styles.header}>
        <IconButton onPress={handleClose}>
          <CloseIcon color="white" width={30} height={30} />
        </IconButton>
        <TextPrimary style={styles.headerTitle}>
          {isAdminMode ? 'Members' : isRemoveMode ? 'Members' : 'Add Users'}
        </TextPrimary>
        {!isAdminMode && (
          <TouchableOpacity
            onPress={hasSelection ? handleNext : undefined}
            activeOpacity={0.7}
            disabled={!hasSelection || isAddingMembers || isRemovingMembers}
          >
            <Text
              style={[styles.nextButton, (!hasSelection || isAddingMembers || isRemovingMembers) && styles.nextButtonDisabled]}
            >
              {isRemoveMode ? 'Remove' : 'Next'}
            </Text>
          </TouchableOpacity>
        )}
        {isAdminMode && <View style={{ width: 40 }} />}
      </View>

      <View style={styles.searchContainer}>
        <SearchBar value={searchText} handleValueChange={setSearchText} />
      </View>

      <View style={styles.listContainer}>
        {isLoading && displayUsers.length === 0 ? (
          <View style={styles.empty}>
            <TextPrimary style={styles.emptyText}>Loading…</TextPrimary>
          </View>
        ) : groupedSections.length === 0 ? (
          <View style={styles.empty}>
            <TextPrimary style={styles.emptyText}>
              {searchText.trim()
                ? 'No users found'
                : isAdminMode
                  ? 'No members to promote'
                  : isRemoveMode
                    ? 'No members to remove'
                    : 'No users to add'}
            </TextPrimary>
          </View>
        ) : (
          <>
            <SectionList
              ref={sectionListRef}
              sections={groupedSections}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <ContactItem
                  contact={item}
                  onPress={handleContactPress}
                  isSelected={!isAdminMode && selectedIds.has(item.id)}
                  showCheckbox={!isAdminMode}
                  useRadioButton={!isAdminMode}
                />
              )}
              renderSectionHeader={({ section: { title } }) => (
                <SectionHeader title={title} />
              )}
              stickySectionHeadersEnabled={false}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={false}
            />
            {!searchText && (
              <AlphabeticalIndex
                sections={sections}
                onLetterPress={handleLetterPress}
              />
            )}
          </>
        )}
      </View>

      <Modal
        visible={isAddingMembers || isRemovingMembers}
        transparent
        animationType="fade"
        statusBarTranslucent
      >
        <View style={styles.loaderOverlay}>
          <ActivityIndicator size="large" color={COLORS.white} />
          <TextPrimary style={styles.loaderOverlayText}>
            {isAddingMembers ? 'Adding members...' : 'Removing members...'}
          </TextPrimary>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

export default AddUsersScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bottomSheetBg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.bottomSheetBg,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.white,
  },
  nextButton: {
    fontSize: 16,
    fontWeight: '500',
    color: COLORS.white,
  },
  nextButtonDisabled: {
    color: 'rgba(255,255,255,0.5)',
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  listContainer: {
    flex: 1,
    position: 'relative',
  },
  listContent: {
    paddingBottom: 20,
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  emptyText: {
    color: COLORS.white,
    fontSize: 16,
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
