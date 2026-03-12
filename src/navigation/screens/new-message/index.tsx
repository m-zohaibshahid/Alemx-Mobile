import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { View, SectionList, StyleSheet, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';

import SearchBar from 'components/ui/search-bar';
import { COLORS } from 'lib/colors';
import TextPrimary from 'components/typography/text-primary';
import { NewMessageHeader } from 'components/chat/organisms/new-message-header';
import { NewGroupItem } from 'components/chat/molecules/new-group-item';
import { NewGroupHeader } from 'components/chat/organisms/new-group-header';
import { SelectedContacts } from 'components/chat/molecules/selected-contacts';
import { ContactItem } from 'components/chat/molecules/contact-item';
import { SectionHeader } from 'components/chat/molecules/section-header';
import { AlphabeticalIndex } from 'components/chat/organisms/alphabetical-index';
import type { ChatsStackScreenProps } from 'types/navigation';
import { searchUsers, type ChatUser } from 'services/chat';
import { useChatSync } from 'hooks/useChatSync';
import { useGroupChat } from 'hooks/useGroupChat';
import { useChat } from 'hooks/useChat';
import type { RootState } from 'store/redux/reelDataSlice';
import { setNewMessageUsers, type NewMessageUser } from 'store/redux/chatSlice';
import type { Contact } from './dummy-contacts';

interface SectionData {
  title: string;
  data: Contact[];
}

function ContactListSkeleton({ count = 8 }: { count?: number }) {
  return (
    <View style={styles.skeletonContainer}>
      {Array.from({ length: count }).map((_, index) => (
        <View key={index} style={styles.skeletonRow}>
          <View style={styles.skeletonAvatar} />
          <View style={styles.skeletonContent}>
            <View style={styles.skeletonName} />
            <View style={styles.skeletonSubline} />
          </View>
        </View>
      ))}
    </View>
  );
}

function NewMessageScreen({ navigation }: ChatsStackScreenProps<'NewMessage'>) {
  const { isSynced } = useChatSync();
  const { createGroup } = useGroupChat();
  const { chats } = useChat();
  const dispatch = useDispatch();

  const cachedUsers = useSelector((state: RootState) => state.chat.newMessageUsers.users);
  const cachedUsersLoaded = useSelector((state: RootState) => state.chat.newMessageUsers.loaded);
  const [searchText, setSearchText] = useState('');
  const [selectedContacts, setSelectedContacts] = useState<Set<string>>(
    new Set()
  );
  const [isSelectMode, setIsSelectMode] = useState(false);
  const [isNewGroupMode, setIsNewGroupMode] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const isMountedRef = useRef(true);
  const initialLoadInFlightRef = useRef<Promise<Contact[]> | null>(null);
  const sectionListRef = useRef<SectionList<Contact, SectionData>>(null);

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // Convert ChatUser from API to Contact format
  const convertUserToContact = useCallback((user: ChatUser): Contact => {

    return {
      id: String(user.id),
      name: user.name || user.nickname || user.username || 'Unknown User',
      username: user.username || user.nickname || 'Unknown User',
      avatar: user.avatar || user.profile_photo || '', // API doesn't provide avatar, will show person icon
      status: 'offline', // API doesn't provide status, default to offline
      lastSeen: undefined
    };
  }, []);

  const convertContactToReduxUser = useCallback((contact: Contact): NewMessageUser => {
    return {
      id: contact.id,
      name: contact.name,
      username: contact.username,
      avatar: contact.avatar,
      status: contact.status,
      lastSeen: contact.lastSeen
    };
  }, []);

  const displayUsers = useMemo(() => {
    const raw = searchText.trim();
    const query = (raw.startsWith('@') ? raw.slice(1).trim() : raw).toLowerCase();
    if (!query) return cachedUsers;
    return cachedUsers.filter(
      (c) =>
        c.name.toLowerCase().includes(query) ||
        (c.username && c.username.toLowerCase().includes(query))
    );
  }, [searchText, cachedUsers]);

  const selectedContactsList = useMemo(() => {
    if (selectedContacts.size === 0) return [];
    const byId = new Map<string, Contact>();
    for (const user of cachedUsers) {
      if (!byId.has(user.id)) byId.set(user.id, user as unknown as Contact);
    }
    return Array.from(selectedContacts)
      .map((id) => byId.get(id))
      .filter(Boolean) as Contact[];
  }, [selectedContacts, cachedUsers]);

  // Load users from API (base list only; search is client-side by name/username)
  const loadUsers = useCallback(async () => {
    if (cachedUsersLoaded) {
      if (isMountedRef.current) setIsLoading(false);
      return;
    }

    if (!isSynced) {
      console.log('⏳ Waiting for user sync...');
      return;
    }

    if (isMountedRef.current) setIsLoading(true);
    try {
      const promise =
        initialLoadInFlightRef.current ??
        (initialLoadInFlightRef.current = (async () => {
          const response = await searchUsers({
            search: undefined,
            limit: 100,
            offset: 0
          });
          if (response.success && response.users) {
            return response.users.map(convertUserToContact);
          }
          return [];
        })());

      const contacts = await promise;
      console.log('🔍 contacts:', contacts);
      dispatch(setNewMessageUsers({ users: contacts.map(convertContactToReduxUser) }));
    } catch (error) {
      console.error('❌ Failed to load users:', error);
    } finally {
      initialLoadInFlightRef.current = null;
      if (isMountedRef.current) setIsLoading(false);
    }
  }, [isSynced, convertUserToContact, cachedUsersLoaded, dispatch, convertContactToReduxUser]);

  // Load users on mount (only once if not already loaded)
  useEffect(() => {
    if (!isSynced) return;
    if (cachedUsersLoaded) {
      setIsLoading(false);
      return;
    }
    loadUsers();
  }, [isSynced, loadUsers, cachedUsersLoaded]);

  const groupedContacts = useMemo(() => {
    // Use users from API instead of dummy data
    let filtered = displayUsers;

    // Group by first letter
    const grouped: Record<string, Contact[]> = {};
    filtered.forEach(contact => {
      const firstLetter = contact.name[0].toUpperCase();
      const letter = /[A-Z]/.test(firstLetter) ? firstLetter : '#';
      if (!grouped[letter]) {
        grouped[letter] = [];
      }
      grouped[letter].push(contact);
    });

    // Sort contacts within each group
    Object.keys(grouped).forEach(letter => {
      grouped[letter].sort((a, b) => a.name.localeCompare(b.name));
    });

    // Convert to section format and sort
    return Object.keys(grouped)
      .sort((a, b) => {
        if (a === '#') return 1;
        if (b === '#') return -1;
        return a.localeCompare(b);
      })
      .map(letter => ({
        title: letter,
        data: grouped[letter]
      }));
  }, [displayUsers]);

  const sections = useMemo(
    () => groupedContacts.map(section => section.title),
    [groupedContacts]
  );

  async function handleContactPress(contact: Contact) {
    if (isSelectMode) {
      handleContactSelect(contact);
      return;
    }

    if (!isSynced) {
      return;
    }

    // Check if a direct chat already exists with this user
    const existingChat = Object.values(chats).find(
      (chat) => 
        !chat.isGroup && 
        chat.otherUserId === contact.id
    );

    if (existingChat) {
      console.log('✅ Existing chat found, navigating to:', existingChat.id);
      navigation.replace('Messages', {
        userId: contact.id,
        chatId: existingChat.id,
        presenceStatus: contact.status,
        lastSeen: contact.lastSeen,
        timestamp: Date.now()
      });
      return;
    }

    navigation.replace('Messages', {
      userId: contact.id,
      presenceStatus: contact.status,
      lastSeen: contact.lastSeen,
      timestamp: Date.now(),
      userData: {
        id: contact.id,
        name: contact.name,
        avatar: contact.avatar,
        username: contact.name
      }
    });
  }

  function handleContactSelect(contact: Contact) {
    const newSelected = new Set(selectedContacts);
    if (newSelected.has(contact.id)) {
      newSelected.delete(contact.id);
    } else {
      newSelected.add(contact.id);
    }
    setSelectedContacts(newSelected);
    if (newSelected.size === 0) {
      setIsSelectMode(false);
    }
  }

  function handleSelectModeToggle() {
    setIsSelectMode(!isSelectMode);
    if (isSelectMode) {
      setSelectedContacts(new Set());
    }
  }

  function handleNewGroupPress() {
    // Switch this screen into "New Group" mode (same UI as NewGroupScreen),
    // instead of navigating to a separate screen.
    setIsNewGroupMode(true);
    setIsSelectMode(false);
    setSelectedContacts(new Set());
    setSearchText('');
  }

  const handleExitNewGroupMode = useCallback(() => {
    setIsNewGroupMode(false);
    setIsSelectMode(false);
    setSelectedContacts(new Set());
    setSearchText('');
  }, []);

  const handleRemoveSelectedContact = useCallback((contactId: string) => {
    setSelectedContacts(prev => {
      const next = new Set(prev);
      next.delete(contactId);
      return next;
    });
  }, []);

  const handleNewGroupNext = useCallback(() => {
    if (selectedContacts.size === 0) return;
    navigation.replace('NewGroupDetails', {
      selectedContactIds: Array.from(selectedContacts)
    });
  }, [navigation, selectedContacts]);

  function handleLetterPress(letter: string) {
    const sectionIndex = groupedContacts.findIndex(
      section => section.title === letter
    );
    if (sectionIndex >= 0 && sectionListRef.current) {
      try {
        sectionListRef.current.scrollToLocation({
          sectionIndex,
          itemIndex: 0,
          viewOffset: 0,
          viewPosition: 0
        });
      } catch (error) {
        // Handle scroll error gracefully
        console.log('Scroll error:', error);
      }
    }
  }

  function handleClose() {
    navigation.goBack();
  }

  const showSkeleton = isLoading && displayUsers.length === 0;



  return (
    <SafeAreaView
      className='flex-1 rounded-t-3xl overflow-hidden'
      style={{ backgroundColor: COLORS.bottomSheetBg }}
      edges={['top']}
    >
      {isNewGroupMode ? (
        <NewGroupHeader
          onClose={handleExitNewGroupMode}
          onNext={handleNewGroupNext}
          showNext={selectedContacts.size > 0}
        />
      ) : (
        <NewMessageHeader
          onClose={handleClose}
          onSelect={handleSelectModeToggle}
          showSelect={isSelectMode}
        />
      )}

      <View className='px-4 pt-2 pb-4'>
        <SearchBar value={searchText} handleValueChange={setSearchText} />
      </View>

      {/* Sticky New Group Button (hidden while already in New Group mode) */}
      {!isNewGroupMode && <NewGroupItem onPress={handleNewGroupPress} />}

      {isNewGroupMode && selectedContactsList.length > 0 && (
        <SelectedContacts
          contacts={selectedContactsList}
          onRemove={handleRemoveSelectedContact}
        />
      )}

      {isNewGroupMode && selectedContactsList.length > 0 && (
        <View className='px-4 py-2'>
          <TextPrimary className='text-txt-dm-secondary text-sm font-inter font-medium text-center'>
            Selected participants.
          </TextPrimary>
        </View>
      )}

      <View className='flex-1 relative'>
        {showSkeleton ? (
          <ContactListSkeleton />
        ) : groupedContacts.length === 0 ? (
          <View className='flex-1 items-center justify-center px-4'>
            <TextPrimary className='text-base font-inter font-regular text-txt-dm-secondary text-center'>
              {searchText.trim() ? 'No users found' : 'No users available'}
            </TextPrimary>
          </View>
        ) : (
          <>
            <SectionList
              ref={sectionListRef}
              sections={groupedContacts}
              keyExtractor={item => item.id}
              renderItem={({ item }) => (
                <ContactItem
                  contact={item}
                  onPress={
                    isNewGroupMode
                      ? handleContactSelect
                      : isSelectMode
                        ? handleContactSelect
                        : handleContactPress
                  }
                  isSelected={selectedContacts.has(item.id)}
                  showCheckbox={isNewGroupMode || isSelectMode}
                  useRadioButton={isNewGroupMode}
                  showUsernameBelowName={!!searchText.trim()}
                />
              )}
              renderSectionHeader={({ section: { title } }) => (
                <SectionHeader title={title} />
              )}
              stickySectionHeadersEnabled={false}
              contentContainerStyle={{ paddingBottom: 20 }}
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
    </SafeAreaView>
  );
}

export default NewMessageScreen;

const styles = StyleSheet.create({
  skeletonContainer: {
    paddingHorizontal: 16
  },
  skeletonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.brdrPrimaryDm
  },
  skeletonAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.gray30,
    marginRight: 12
  },
  skeletonContent: {
    flex: 1
  },
  skeletonName: {
    width: '60%',
    height: 14,
    backgroundColor: COLORS.gray30,
    borderRadius: 6,
    marginBottom: 8
  },
  skeletonSubline: {
    width: '40%',
    height: 12,
    backgroundColor: COLORS.gray30,
    borderRadius: 6
  }
});

