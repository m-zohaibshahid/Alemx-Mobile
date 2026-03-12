import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { View, TouchableOpacity, Text, StyleSheet, DeviceEventEmitter } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import SearchBar from 'components/ui/search-bar';
import { MediaGrid, type MediaItem, MediaViewer, ForwardMessageModal } from '../media/components';
import type { ChatsStackScreenProps } from 'types/navigation';
import { COLORS } from 'lib/colors';
import TrashIcon from 'assets/svgs/trash.svg';
import ShareIcon from 'assets/svgs/share.svg';

export const MEDIA_SELECT_EVENT = 'MEDIA_SELECT_EVENT';

interface MediaItemWithMetadata extends MediaItem {
  fileName?: string;
  date?: string;
  chatName?: string;
}

const dummyMediaData: MediaItemWithMetadata[] = [
  {
    id: '1',
    uri: 'https://i.pravatar.cc/300?img=1',
    type: 'image',
    fileName: 'photo_2024_01_15.jpg',
    date: '2024-01-15',
    chatName: 'Eli Navarro',
  },
  {
    id: '2',
    uri: 'https://i.pravatar.cc/300?img=2',
    type: 'image',
    fileName: 'screenshot_2024_01_20.png',
    date: '2024-01-20',
    chatName: 'Marco Bellamy',
  },
  {
    id: '3',
    uri: 'https://i.pravatar.cc/300?img=3',
    type: 'video',
    duration: 34,
    fileName: 'video_2024_01_22.mp4',
    date: '2024-01-22',
    chatName: 'Sofia Park',
  },
  {
    id: '4',
    uri: 'https://i.pravatar.cc/300?img=4',
    type: 'image',
    fileName: 'image_2024_02_01.jpg',
    date: '2024-02-01',
    chatName: 'Adrian Walker',
  },
  {
    id: '5',
    uri: 'https://i.pravatar.cc/300?img=5',
    type: 'image',
    fileName: 'photo_2024_02_05.jpg',
    date: '2024-02-05',
    chatName: 'Keira Holt',
  },
  {
    id: '6',
    uri: 'https://i.pravatar.cc/300?img=6',
    type: 'video',
    duration: 123,
    fileName: 'movie_2024_02_10.mp4',
    date: '2024-02-10',
    chatName: 'Mira Alston',
  },
  {
    id: '7',
    uri: 'https://i.pravatar.cc/300?img=7',
    type: 'image',
    fileName: 'screenshot_2024_02_15.png',
    date: '2024-02-15',
    chatName: 'Origins 101 - Study Circle',
  },
  {
    id: '8',
    uri: 'https://i.pravatar.cc/300?img=8',
    type: 'image',
    fileName: 'photo_2024_02_20.jpg',
    date: '2024-02-20',
    chatName: 'Eli Navarro',
  },
  {
    id: '9',
    uri: 'https://i.pravatar.cc/300?img=9',
    type: 'video',
    duration: 45,
    fileName: 'video_2024_02_25.mp4',
    date: '2024-02-25',
    chatName: 'Marco Bellamy',
  },
  {
    id: '10',
    uri: 'https://i.pravatar.cc/300?img=10',
    type: 'image',
    fileName: 'image_2024_03_01.jpg',
    date: '2024-03-01',
    chatName: 'Sofia Park',
  },
  {
    id: '11',
    uri: 'https://i.pravatar.cc/300?img=11',
    type: 'image',
    fileName: 'photo_2024_03_05.jpg',
    date: '2024-03-05',
    chatName: 'Adrian Walker',
  },
  {
    id: '12',
    uri: 'https://i.pravatar.cc/300?img=12',
    type: 'video',
    duration: 67,
    fileName: 'clip_2024_03_10.mp4',
    date: '2024-03-10',
    chatName: 'Keira Holt',
  },
  {
    id: '13',
    uri: 'https://i.pravatar.cc/300?img=13',
    type: 'image',
    fileName: 'screenshot_2024_03_15.png',
    date: '2024-03-15',
    chatName: 'Mira Alston',
  },
  {
    id: '14',
    uri: 'https://i.pravatar.cc/300?img=14',
    type: 'image',
    fileName: 'photo_2024_03_20.jpg',
    date: '2024-03-20',
    chatName: 'Origins 101 - Study Circle',
  },
  {
    id: '15',
    uri: 'https://i.pravatar.cc/300?img=15',
    type: 'video',
    duration: 89,
    fileName: 'video_2024_03_25.mp4',
    date: '2024-03-25',
    chatName: 'Eli Navarro',
  },
];

function MediaScreen({ navigation }: ChatsStackScreenProps<'Media'>) {
  const [searchText, setSearchText] = useState('');
  const [selectedMedia, setSelectedMedia] = useState<MediaItemWithMetadata | null>(null);
  const [isViewerVisible, setIsViewerVisible] = useState(false);
  const [isForwardModalVisible, setIsForwardModalVisible] = useState(false);
  const [selectedMediaIds, setSelectedMediaIds] = useState<string[]>([]);
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [mediaData, setMediaData] = useState<MediaItemWithMetadata[]>(dummyMediaData);

  useEffect(() => {
    const subscription = DeviceEventEmitter.addListener(MEDIA_SELECT_EVENT, (data: { mediaId: string }) => {
      console.log('🎯 [Media] Received MEDIA_SELECT_EVENT with mediaId:', data.mediaId);
      setIsViewerVisible(false);
      setIsSelectionMode(true);
      if (data.mediaId) {
        setSelectedMediaIds([data.mediaId]);
      }
      setTimeout(() => {
        setSelectedMedia(null);
      }, 300);
    });

    return () => {
      subscription.remove();
    };
  }, []);

  const filteredMedia = useMemo(() => {
    if (!searchText.trim()) {
      return mediaData;
    }

    const searchLower = searchText.toLowerCase();
    return mediaData.filter((item) => {
      if (item.fileName?.toLowerCase().includes(searchLower)) {
        return true;
      }
      if (item.chatName?.toLowerCase().includes(searchLower)) {
        return true;
      }
      if (item.date?.toLowerCase().includes(searchLower)) {
        return true;
      }
      if (item.type === 'image' && searchLower.includes('image')) {
        return true;
      }
      if (item.type === 'video' && searchLower.includes('video')) {
        return true;
      }
      if (searchLower.includes('.jpg') && item.fileName?.includes('.jpg')) {
        return true;
      }
      if (searchLower.includes('.png') && item.fileName?.includes('.png')) {
        return true;
      }
      if (searchLower.includes('.mp4') && item.fileName?.includes('.mp4')) {
        return true;
      }
      return false;
    });
  }, [searchText, mediaData]);

  function handleMediaPress(item: MediaItem, index: number) {
    console.log('[Media] handleMediaPress - Item:', item.id, 'Type:', item.type, 'Index:', index);

    if (isSelectionMode) {
      toggleMediaSelection(item.id);
    } else {
      setSelectedMedia(item as MediaItemWithMetadata);
      setIsViewerVisible(true);
    }
  }

  function toggleMediaSelection(id: string) {
    setSelectedMediaIds((prev) => {
      if (prev.includes(id)) {
        console.log('[Media] Removing from selection:', id);
        return prev.filter((mediaId) => mediaId !== id);
      } else {
        console.log('[Media] Adding to selection:', id);
        return [...prev, id];
      }
    });
  }

  function handleCloseViewer() {
    console.log('[Media] handleCloseViewer');
    setIsViewerVisible(false);
    setTimeout(() => {
      setSelectedMedia(null);
    }, 300);
  }

  function handleShowInChat() {
    console.log('[Media] handleShowInChat - Media:', selectedMedia?.id);
    handleCloseViewer();
  }

  function handleForward() {
    console.log('[Media] handleForward - Opening forward modal for media:', selectedMedia?.id);
    setIsViewerVisible(false);
    setTimeout(() => {
      setIsForwardModalVisible(true);
    }, 300);
  }

  const handleSelect = useCallback(() => {
    console.log('✅ [Media] handleSelect CALLED - START');
    console.log('[Media] handleSelect - selectedMedia:', selectedMedia?.id);
    console.log('[Media] handleSelect - current isSelectionMode:', isSelectionMode);
    handleCloseViewer();
    setIsSelectionMode(true);
    console.log('[Media] handleSelect - isSelectionMode set to true');
    if (selectedMedia) {
      setSelectedMediaIds([selectedMedia.id]);
      console.log('[Media] handleSelect - added media to selection:', selectedMedia.id);
    }
    console.log('✅ [Media] handleSelect - END');
  }, [selectedMedia, isSelectionMode]);

  console.log('[Media] Render - handleSelect created:', !!handleSelect, 'name:', handleSelect.name);

  function handleForwardToContacts(contactIds: string[]) {
    console.log('[Media] handleForwardToContacts - Contacts:', contactIds, 'Media:', selectedMedia?.id);
    setIsForwardModalVisible(false);
    setTimeout(() => {
      setSelectedMedia(null);
    }, 300);
  }

  return (
    <SafeAreaView className='flex-1 bg-primary-bg' edges={['top']}>
      <View className='px-4 pt-4'>
        <SearchBar
          value={searchText}
          handleValueChange={setSearchText}
        />
      </View>

      <View className='flex-1 mt-4'>
        <MediaGrid
          media={filteredMedia}
          onMediaPress={handleMediaPress}
          selectedIds={selectedMediaIds}
          selectionMode={isSelectionMode}
        />
      </View>

      {isSelectionMode && selectedMediaIds.length > 0 && (
        <View style={styles.selectionBar}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => {
              console.log('[Media] Delete selected:', selectedMediaIds);
              setMediaData((prev) => prev.filter((item) => !selectedMediaIds.includes(item.id)));
              setSelectedMediaIds([]);
              setIsSelectionMode(false);
            }}>
            <TrashIcon width={24} height={24} color={COLORS.white} />
            <Text style={styles.actionText}>Delete</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => {
              console.log('[Media] Forward selected:', selectedMediaIds);
              setIsSelectionMode(false);
              setIsForwardModalVisible(true);
            }}>
            <ShareIcon width={24} height={24} color={COLORS.white} />
            <Text style={styles.actionText}>Forward</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => {
              setIsSelectionMode(false);
              setSelectedMediaIds([]);
            }}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      )}

      <MediaViewer
        visible={isViewerVisible}
        media={selectedMedia}
        onClose={handleCloseViewer}
        onShowInChat={handleShowInChat}
        onForward={handleForward}
        onSelect={() => {
          console.log('🟢 [Media] INLINE onSelect called - this should trigger handleSelect');
          handleSelect();
        }}
        onDelete={() => {
          if (selectedMedia?.id) {
            console.log('[Media] Deleting media from viewer:', selectedMedia.id);
            setMediaData((prev) => prev.filter((item) => item.id !== selectedMedia.id));
            setSelectedMediaIds((prev) => prev.filter((id) => id !== selectedMedia.id));
            handleCloseViewer();
          }
        }}
        chatName={selectedMedia?.chatName}
        date={selectedMedia?.date}
      />

      <ForwardMessageModal
        visible={isForwardModalVisible}
        onClose={() => setIsForwardModalVisible(false)}
        onForward={handleForwardToContacts}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  selectionBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    backgroundColor: COLORS.secondaryBg,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  actionButton: {
    flexDirection: 'column',
    alignItems: 'center',
    gap: 4,
  },
  actionText: {
    color: COLORS.white,
    fontSize: 12,
    fontFamily: 'Inter',
  },
  cancelButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  cancelText: {
    color: COLORS.gray50,
    fontSize: 14,
    fontFamily: 'Inter',
    fontWeight: '500',
  },
});


export default MediaScreen;
