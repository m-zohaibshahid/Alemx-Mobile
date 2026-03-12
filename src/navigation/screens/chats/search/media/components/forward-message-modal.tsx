import React, { useState, useMemo } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  TextInput,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FastImage from 'react-native-fast-image';
import { COLORS } from 'lib/colors';
import CloseIcon from 'assets/svgs/close.svg';
import SearchIcon from 'assets/svgs/search.svg';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface Contact {
  id: string;
  name: string;
  avatar?: string;
  lastSeen?: string;
}

interface ForwardMessageModalProps {
  visible: boolean;
  onClose: () => void;
  onForward: (selectedIds: string[]) => void;
}

const dummyContacts: Contact[] = [
  { id: '1', name: 'Eli Navarro', avatar: 'https://i.pravatar.cc/100?img=1' },
  { id: '2', name: 'Marco Bellamy', avatar: 'https://i.pravatar.cc/100?img=2' },
  { id: '3', name: 'Adrian Walker', avatar: 'https://i.pravatar.cc/100?img=3' },
  { id: '4', name: 'Keira Holt', avatar: 'https://i.pravatar.cc/100?img=4' },
  { id: '5', name: 'Noemi Rivers', avatar: 'https://i.pravatar.cc/100?img=5' },
  { id: '6', name: 'Ayo Chen', avatar: 'https://i.pravatar.cc/100?img=6' },
  { id: '7', name: 'Mira Alston', avatar: 'https://i.pravatar.cc/100?img=7' },
  { id: '8', name: 'Mason Rivera', avatar: 'https://i.pravatar.cc/100?img=8' },
];

export function ForwardMessageModal({
  visible,
  onClose,
  onForward,
}: ForwardMessageModalProps) {
  const [searchText, setSearchText] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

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
    console.log('[ForwardModal] toggleSelection -', id);
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((selectedId) => selectedId !== id);
      }
      return [...prev, id];
    });
  };

  const handleForward = () => {
    console.log('[ForwardModal] handleForward - Selected IDs:', selectedIds);
    if (selectedIds.length > 0) {
      onForward(selectedIds);
      setSelectedIds([]);
      setSearchText('');
      onClose();
    } else {
      console.log('[ForwardModal] No contacts selected');
    }
  };

  const handleClose = () => {
    console.log('[ForwardModal] handleClose');
    setSelectedIds([]);
    setSearchText('');
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <SafeAreaView edges={['bottom']} style={styles.safeArea}>
            <View style={styles.header}>
              <Text style={styles.title}>Forward</Text>
              <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
                <CloseIcon width={24} height={24} color={COLORS.white} />
              </TouchableOpacity>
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
                        styles.checkbox,
                        isSelected && styles.checkboxSelected,
                      ]}>
                      {isSelected && <View style={styles.checkboxInner} />}
                    </View>
                  </TouchableOpacity>
                );
              }}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={false}
            />

            {selectedIds.length > 0 && (
              <View style={styles.footer}>
                <TouchableOpacity
                  style={styles.forwardButton}
                  onPress={handleForward}
                  activeOpacity={0.8}>
                  <Text style={styles.forwardButtonText}>
                    Forward to {selectedIds.length} contact{selectedIds.length > 1 ? 's' : ''}
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </SafeAreaView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: COLORS.primaryBg,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '85%',
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.secondaryBg,
  },
  title: {
    color: COLORS.white,
    fontSize: 18,
    fontFamily: 'Inter',
    fontWeight: '600',
  },
  closeButton: {
    position: 'absolute',
    right: 20,
    padding: 4,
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
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.gray50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  checkboxInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.white,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.secondaryBg,
  },
  forwardButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  forwardButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontFamily: 'Inter',
    fontWeight: '600',
  },
});
