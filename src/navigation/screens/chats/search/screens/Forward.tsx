import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  TextInput,
  Dimensions,
  DeviceEventEmitter,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FastImage from 'react-native-fast-image';
import { COLORS } from 'lib/colors';
import CloseIcon from 'assets/svgs/close.svg';
import SearchIcon from 'assets/svgs/search.svg';
import ClipIcon from 'assets/svgs/clip.svg';
import EmojiIcon from 'assets/svgs/emoji-icon.svg';
import SendIcon from 'assets/svgs/chat/send_svg.svg';
import ShareIcon from 'assets/svgs/chat/share_svg.svg';
import type { ChatsStackScreenProps } from 'types/navigation';

const FORWARD_COMPLETE_EVENT = 'FORWARD_COMPLETE_EVENT';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface Contact {
  id: string;
  name: string;
  avatar?: string;
  lastSeen?: string;
}

const dummyContacts: Contact[] = [
  { id: '1', name: 'Eli Navarro', avatar: 'https://i.pravatar.cc/100?img=1' },
  { id: '2', name: 'Marco Bellamy', avatar: 'https://i.pravatar.cc/100?img=2' },
  { id: '3', name: 'Adrian Walker', avatar: 'https://i.pravatar.cc/100?img=3' },
  { id: '4', name: 'Keira Holt', avatar: 'https://i.pravatar.cc/100?img=4' },
  { id: '5', name: 'Naomi Rivers', avatar: 'https://i.pravatar.cc/100?img=5' },
  { id: '6', name: 'Aya Chen', avatar: 'https://i.pravatar.cc/100?img=6' },
  { id: '7', name: 'Mira Alston', avatar: 'https://i.pravatar.cc/100?img=7' },
  { id: '8', name: 'Mason Rivera', avatar: 'https://i.pravatar.cc/100?img=8' },
];

export function ForwardScreen({ navigation, route }: ChatsStackScreenProps<'Forward'>) {
  const [searchText, setSearchText] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [message, setMessage] = useState('');

  const mediaIds = route.params?.mediaIds || [];

  const filteredContacts = useMemo(() => {
    if (!searchText.trim()) {
      return dummyContacts;
    }
    const searchLower = searchText.toLowerCase();
    return dummyContacts.filter((contact) =>
      contact.name.toLowerCase().includes(searchLower)
    );
  }, [searchText]);

  const toggleSelection = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((selectedId) => selectedId !== id);
      }
      return [...prev, id];
    });
  };

  const handleSend = () => {
    if (selectedIds.length > 0) {
      console.log('[ForwardScreen] Forwarding to:', selectedIds, 'Media:', mediaIds, 'Message:', message);
      DeviceEventEmitter.emit(FORWARD_COMPLETE_EVENT);
      navigation.goBack();
    }
  };

  const canSend = selectedIds.length > 0;

  const handleClose = () => {
    navigation.goBack();
  };

  const handleAttachment = () => {
    console.log('[ForwardScreen] Attachment pressed');
  };

  const handleEmoji = () => {
    console.log('[ForwardScreen] Emoji pressed');
  };

  const messageCount = mediaIds.length;
  const messageCountText = messageCount === 1 ? 'Forward Message' : `Forward ${messageCount} Messages`;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
          <CloseIcon width={24} height={24} color={COLORS.white} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.title}>Forward</Text>
        </View>
        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchInputWrapper}>
          <SearchIcon width={20} height={20} color={COLORS.gray50} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search"
            placeholderTextColor={COLORS.gray50}
            value={searchText}
            onChangeText={setSearchText}
          />
        </View>
      </View>

      <FlatList
        data={filteredContacts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const isSelected = selectedIds.includes(item.id);
          return (
            <TouchableOpacity
              style={styles.contactItem}
              onPress={() => toggleSelection(item.id)}
              activeOpacity={0.7}>
              <View style={styles.contactInfo}>
                <FastImage
                  source={{ uri: item.avatar }}
                  style={styles.avatar}
                  resizeMode={FastImage.resizeMode.cover}
                />
                <Text style={styles.contactName}>{item.name}</Text>
              </View>
              <View
                style={[
                  styles.selectionCircle,
                  isSelected && styles.selectionCircleSelected,
                ]}>
                {isSelected && <View style={styles.selectionCircleInner} />}
              </View>
            </TouchableOpacity>
          );
        }}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      <View style={styles.messageInputContainer}>
        <View style={styles.messageHeader}>
          <View style={styles.messageHeaderRow}>
            <ShareIcon width={20} height={20} color={COLORS.white} />
            <Text style={styles.messageHeaderText}>{messageCountText}</Text>
          </View>
          <Text style={styles.messageSubText}>Message</Text>
        </View>
        <View style={styles.inputWrapper}>
          <TouchableOpacity
            onPress={handleAttachment}
            style={styles.attachmentButton}
            activeOpacity={0.7}>
            <ClipIcon width={24} height={24} color={COLORS.gray50} />
          </TouchableOpacity>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.messageInput}
              placeholder="Write a message..."
              placeholderTextColor={COLORS.gray50}
              value={message}
              onChangeText={setMessage}
              multiline
            />
            <TouchableOpacity
              onPress={handleEmoji}
              style={styles.emojiButton}
              activeOpacity={0.7}>
              <EmojiIcon width={20} height={20} color={COLORS.gray50} />
            </TouchableOpacity>
          </View>
          <TouchableOpacity
            onPress={handleSend}
            style={[
              styles.sendButton,
              !canSend && styles.sendButtonDisabled,
            ]}
            activeOpacity={0.7}
            disabled={!canSend}>
            <SendIcon
              width={24}
              height={24}
              color={canSend ? COLORS.white : COLORS.gray50}
            />
          </TouchableOpacity>
        </View>
        <View style={styles.gestureBar} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.primaryBg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  closeButton: {
    padding: 4,
    width: 32,
    alignItems: 'flex-start',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  title: {
    color: COLORS.white,
    fontSize: 18,
    fontFamily: 'Inter',
    fontWeight: '600',
  },
  headerSpacer: {
    width: 32,
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  searchInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.secondaryBg,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    color: COLORS.white,
    fontSize: 16,
    fontFamily: 'Inter',
    padding: 0,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  contactInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.secondaryBg,
  },
  contactName: {
    color: COLORS.white,
    fontSize: 16,
    fontFamily: 'Inter',
    fontWeight: '500',
  },
  selectionCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.gray50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectionCircleSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  selectionCircleInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.white,
  },
  messageInputContainer: {
    backgroundColor: COLORS.secondaryBg,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  messageHeader: {
    marginBottom: 12,
  },
  messageHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 2,
  },
  messageHeaderText: {
    color: COLORS.white,
    fontSize: 18,
    fontFamily: 'Inter',
    fontWeight: '600',
  },
  messageSubText: {
    color: COLORS.gray50,
    fontSize: 14,
    fontFamily: 'Inter',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primaryBg,
    borderRadius: 24,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
    marginBottom: 8,
  },
  attachmentButton: {
    padding: 4,
  },
  inputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  },
  messageInput: {
    flex: 1,
    color: COLORS.white,
    fontSize: 16,
    fontFamily: 'Inter',
    maxHeight: 100,
    paddingVertical: 8,
    paddingRight: 32,
  },
  emojiButton: {
    position: 'absolute',
    right: 4,
    padding: 4,
  },
  sendButton: {
    padding: 4,
    backgroundColor: '#FF0000',
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: 'transparent',
  },
  gestureBar: {
    width: 40,
    height: 4,
    backgroundColor: COLORS.white,
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: 4,
  },
});
