import React, { useState, useMemo, useRef, useCallback } from 'react';
import {
  View,
  SectionList,
  TouchableOpacity,
  Modal,
  Text,
  Linking,
  StyleSheet,
  FlatList,
  Alert,
  Platform,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import Share from 'react-native-share';
import {  useSafeAreaInsets } from 'react-native-safe-area-context';
import Clipboard from '@react-native-clipboard/clipboard';

import SearchBar from 'components/ui/search-bar';
import { COLORS } from 'lib/colors';
import { NewMessageHeader } from 'components/chat/organisms/new-message-header';
import { ContactItem } from 'components/chat/molecules/contact-item';
import { SectionHeader } from 'components/chat/molecules/section-header';
import { RadioButton } from 'components/chat/atoms/radio-button';

import { dummyContacts, type Contact } from 'navigation/screens/new-message/dummy-contacts';

import ShareIcon from 'assets/svgs/share.svg';
import WhatsappIcon from 'assets/svgs/whatsapp-icon.svg';
import TelegramIcon from 'assets/svgs/telegram-icon.svg';
import MessengerIcon from 'assets/svgs/messangerIcon.svg';
import DownloadIcon from 'assets/svgs/download-icon.svg';
import CopyLinkIcon from 'assets/svgs/link-icon.svg';

interface SectionData {
  title: string;
  data: Contact[];
}

interface ForwardScreenProps {
  visible: boolean;
  onClose: () => void;
  onSend: (selectedContactIds: string[]) => void;
  title?: string;
  shareUrl?: string;
  showExternalShareRow?: boolean;
  /** When provided, use this list instead of static dummy data. When null, show loading. */
  contacts?: Contact[] | null;
}

export function ForwardScreen({
  visible,
  onClose,
  onSend,
  title = 'Forward',
  shareUrl,
  showExternalShareRow = false,
  contacts: contactsProp,
}: ForwardScreenProps) {
  const [searchText, setSearchText] = useState('');
  const [selectedContacts, setSelectedContacts] = useState<Set<string>>(new Set());

  const sectionListRef = useRef<SectionList<Contact, SectionData>>(null);
  const insets = useSafeAreaInsets();

  /* -------------------- DATA -------------------- */
  const sourceContacts = contactsProp === undefined ? dummyContacts : (contactsProp ?? []);

  const groupedContacts = useMemo(() => {
    const searchLower = searchText.trim().toLowerCase();

    const filtered = searchLower
      ? sourceContacts.filter(c =>
        c.name.toLowerCase().includes(searchLower),
      )
      : sourceContacts;

    const grouped: Record<string, Contact[]> = {};

    filtered.forEach(contact => {
      const letter = /^[A-Za-z0-9]/.test(contact.name[0])
        ? contact.name[0].toUpperCase()
        : '#';

      grouped[letter] ??= [];
      grouped[letter].push(contact);
    });

    return Object.keys(grouped)
      .sort((a, b) => (a === '#' ? 1 : b === '#' ? -1 : a.localeCompare(b)))
      .map(letter => ({
        title: letter,
        data: grouped[letter].sort((a, b) =>
          a.name.localeCompare(b.name),
        ),
      }));
  }, [searchText, sourceContacts]);

  const sections = useMemo(
    () => groupedContacts.map(s => s.title),
    [groupedContacts],
  );

  /* -------------------- HANDLERS -------------------- */

  const toggleContact = useCallback((contact: Contact) => {
    setSelectedContacts(prev => {
      const next = new Set(prev);
      next.has(contact.id)
        ? next.delete(contact.id)
        : next.add(contact.id);
      return next;
    });
  }, []);

  const handleSend = useCallback(() => {
    if (selectedContacts.size) {
      onSend([...selectedContacts]);
    }
  }, [selectedContacts, onSend]);

  const handleLetterPress = useCallback(
    (letter: string) => {
      const index = groupedContacts.findIndex(s => s.title === letter);
      if (index >= 0) {
        sectionListRef.current?.scrollToLocation({
          sectionIndex: index,
          itemIndex: 0,
        });
      }
    },
    [groupedContacts],
  );

  const copyToClipboard = useCallback(() => {
    if (!shareUrl) return;
    Clipboard.setString(shareUrl);
    Alert.alert('Copied', 'Link copied to clipboard');
  }, [shareUrl]);

  const openUrl = useCallback((url: string) => {
    Linking.openURL(url).catch(() => {
      Alert.alert('Error', 'Unable to open the app');
    });
  }, []);

  /* -------------------- SHARE ACTIONS -------------------- */

  const shareActions = useMemo(
    () => [
      {
        key: 'share',
        label: 'Share',
        icon: <ShareIcon width={24} height={24} />,
        bg: '#FFFFFF0D',
        onPress: async () => {
          try {
            await Share.open({
              message: shareUrl || '',
            });
          } catch {
          }
        },
      },

      {
        key: 'copy',
        label: 'Copy Link',
        icon: <CopyLinkIcon width={24} height={24} />,
        bg: '#FFFFFF0D',
        onPress: copyToClipboard,
      },

      {
        key: 'download',
        label: 'Download',
        icon: <DownloadIcon width={24} height={24} />,
        bg: '#FFFFFF0D',
        onPress: () => {
          if (!shareUrl) return;
          openUrl(shareUrl); // open browser / file
        },
      },

      {
        key: 'whatsapp',
        label: 'WhatsApp',
        icon: <WhatsappIcon width={24} height={24} />,
        bg: '#00DB3D',
        onPress: () => {
          if (!shareUrl) return;
          openUrl(`https://wa.me/?text=${encodeURIComponent(shareUrl)}`);
        },
      },

      {
        key: 'telegram',
        label: 'Telegram',
        icon: <TelegramIcon width={24} height={24} />,
        bg: '#27A5E5',
        onPress: () => {
          if (!shareUrl) return;
          openUrl(
            `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}`
          );
        },
      },

      {
        key: 'messenger',
        label: 'Messenger',
        icon: <MessengerIcon width={24} height={24} />,
        bg: '#0099FF',
        onPress: () => {
          if (!shareUrl) return;
          openUrl(
            Platform.select({
              ios: `fb-messenger://share?link=${encodeURIComponent(shareUrl)}`,
              android: `fb-messenger://share?link=${encodeURIComponent(shareUrl)}`,
              default: `https://m.me/share?link=${encodeURIComponent(shareUrl)}`,
            })!
          );
        },
      },
    ],
    [shareUrl, copyToClipboard, openUrl],
  );

  if (!visible) return null;

  /* -------------------- RENDER -------------------- */

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>

      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable
          style={[
            styles.container,
            { paddingBottom: insets.bottom },
          ]}
          onStartShouldSetResponder={() => true}
          onPress={(e) => e.stopPropagation()}
        >
        <NewMessageHeader
          onClose={onClose}
          onSelect={handleSend}
          showSelect={selectedContacts.size > 0}
          selectLabel={title}
          title={title}
        />

        <View style={styles.searchWrapper}>
          <SearchBar value={searchText} handleValueChange={setSearchText} />
        </View>

        <View style={styles.listWrapper}>
          {contactsProp === null ? (
            <View style={styles.loadingWrapper}>
              <ActivityIndicator size="large" color={COLORS.primary} />
              <Text style={styles.loadingText}>Loading shareable…</Text>
            </View>
          ) : groupedContacts.length === 0 ? (
            <View style={styles.loadingWrapper}>
              <Text style={styles.emptyText}>No contacts to share with</Text>
            </View>
          ) : (
            <SectionList
              ref={sectionListRef}
              sections={groupedContacts}
              keyExtractor={item => item.id}
              stickySectionHeadersEnabled={false}
              showsVerticalScrollIndicator={false}
              renderSectionHeader={({ section }) => (
                <SectionHeader title={section.title} />
              )}
              renderItem={({ item }) => {
                const isSelected = selectedContacts.has(item.id);
                return (
                  <View style={styles.row}>

                    <View style={styles.contact}>
                      <ContactItem
                        contact={item}
                        onPress={() => toggleContact(item)}
                        showCheckbox={false}
                        useRadioButton={false}
                      />
                    </View>
                    <View style={styles.radio}>
                      <RadioButton
                        checked={isSelected}
                        onPress={() => toggleContact(item)}
                      />
                    </View>
                  </View>
                );
              }}
            />
          )}
        </View>

        {showExternalShareRow && (
          <View style={styles.shareContainer}>
            <FlatList
              horizontal
              data={shareActions}
              keyExtractor={item => item.key}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.shareList}
              renderItem={({ item }) => (
                <View style={styles.shareItem}>
                  <TouchableOpacity onPress={item.onPress} activeOpacity={0.7}>
                    <View style={[styles.shareIcon, { backgroundColor: item.bg }]}>
                      {item.icon}
                    </View>
                  </TouchableOpacity>
                  <Text style={styles.shareLabel}>{item.label}</Text>
                </View>
              )}
            />
          </View>
        )}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

/* -------------------- STYLES -------------------- */

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  container: {
    height:'75%',
    backgroundColor: COLORS.bottomSheetBg,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  searchWrapper: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
  },
  listWrapper: {
    flex: 1,
    position: 'relative',
  },
  loadingWrapper: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: COLORS.txtDmSecondary,
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.txtDmSecondary,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  radio: {
    marginLeft: 16,
    marginRight: 12,
  },
  contact: {
    flex: 1,
    marginRight: -16,
  },
  shareContainer: {
    borderTopWidth: 1,
    borderTopColor: COLORS.brdrPrimaryDm,
    paddingTop: 12,
    paddingBottom: 20
  },
  shareList: {
    paddingHorizontal: 16,
  },
  shareItem: {
    alignItems: 'center',
    marginRight: 16,
  },
  shareIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  shareLabel: {
    marginTop: 6,
    fontSize: 12,
    color: COLORS.white,
  },
});
