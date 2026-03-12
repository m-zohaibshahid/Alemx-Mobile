
import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { View, Text, StyleSheet, DeviceEventEmitter, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Share from 'react-native-share';
import RNFS from 'react-native-fs';
import { MediaGrid, MediaViewer, type MediaItem } from '../media/components';
import { COLORS } from 'lib/colors';
import { getProfileContentWithCache, getProfileContentGroupWithCache } from 'services/chat/profile-content';
import type { ChatsStackScreenProps } from 'types/navigation';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { ForwardActionSheet } from 'components/chat/organisms/forward-sheet-modal';
import SocialMediaModal from 'components/chat/molecules/social-media-modal';
import { DeleteChatConfirmation } from 'components/chat/molecules/delete-chat-confirmation';
import { BottomSelectionBar } from 'components/chat/molecules/bottom-selection-bar';

const FORWARD_COMPLETE_EVENT = 'FORWARD_COMPLETE_EVENT';

interface SearchResultsProps {
  searchText: string;
  chats: any[];
  onChatPress: (chatId: string, userId: string) => void;
}

// const dummyMediaData: MediaItem[] = [
//   {
//     id: '1',
//     uri: 'https://i.pravatar.cc/300?img=1',
//     type: 'image',
//     name: 'Photo',
//   },
//   {
//     id: '2',
//     uri: 'https://i.pravatar.cc/300?img=2',
//     type: 'image',
//     name: 'Svg',
//   },
//   {
//     id: '3',
//     uri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
//     type: 'video',
//     duration: 596,
//     name: 'Big Buck Bunny',
//   },
//   {
//     id: '4',
//     uri: 'https://i.pravatar.cc/300?img=4',
//     type: 'image',
//     name: 'Portrait 4',
//   },
//   {
//     id: '5',
//     uri: 'https://i.pravatar.cc/300?img=5',
//     type: 'image',
//     name: 'Portrait 5',
//   },
//   {
//     id: '6',
//     uri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
//     type: 'video',
//     duration: 653,
//     name: 'Elephants Dream',
//   },
//   {
//     id: '7',
//     uri: 'https://i.pravatar.cc/300?img=7',
//     type: 'image',
//     name: 'Portrait 7',
//   },
//   {
//     id: '8',
//     uri: 'https://i.pravatar.cc/300?img=8',
//     type: 'image',
//     name: 'Portrait 8',
//   },
//   {
//     id: '9',
//     uri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
//     type: 'video',
//     duration: 15,
//     name: 'For Bigger Blazes',
//   },
//   {
//     id: '10',
//     uri: 'https://i.pravatar.cc/300?img=10',
//     type: 'image',
//     name: 'Portrait 10',
//   },
//   {
//     id: '11',
//     uri: 'https://i.pravatar.cc/300?img=11',
//     type: 'image',
//     name: 'Portrait 11',
//   },
//   {
//     id: '12',
//     uri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
//     type: 'video',
//     duration: 15,
//     name: 'For Bigger Escapes',
//   },
//   {
//     id: '13',
//     uri: 'https://i.pravatar.cc/300?img=13',
//     type: 'image',
//     name: 'Portrait 13',
//   },
//   {
//     id: '14',
//     uri: 'https://i.pravatar.cc/300?img=14',
//     type: 'image',
//     name: 'Portrait 14',
//   },
//   {
//     id: '15',
//     uri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
//     type: 'video',
//     duration: 15,
//     name: 'For Bigger Fun',
//   },
//   {
//     id: '16',
//     uri: 'https://i.pravatar.cc/300?img=16',
//     type: 'image',
//     name: 'Portrait 16',
//   },
//   {
//     id: '17',
//     uri: 'https://i.pravatar.cc/300?img=17',
//     type: 'image',
//     name: 'Portrait 17',
//   },
//   {
//     id: '18',
//     uri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
//     type: 'video',
//     duration: 15,
//     name: 'For Bigger Joyrides',
//   },
//   {
//     id: '19',
//     uri: 'https://i.pravatar.cc/300?img=19',
//     type: 'image',
//     name: 'Portrait 19',
//   },
//   {
//     id: '20',
//     uri: 'https://i.pravatar.cc/300?img=20',
//     type: 'image',
//     name: 'Portrait 20',
//   },
//   {
//     id: '21',
//     uri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
//     type: 'video',
//     duration: 15,
//     name: 'For Bigger Meltdowns',
//   },
//   {
//     id: '22',
//     uri: 'https://i.pravatar.cc/300?img=22',
//     type: 'image',
//     name: 'Portrait 22',
//   },
//   {
//     id: '23',
//     uri: 'https://i.pravatar.cc/300?img=23',
//     type: 'image',
//     name: 'Portrait 23',
//   },
//   {
//     id: '24',
//     uri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
//     type: 'video',
//     duration: 888,
//     name: 'Sintel',
//   },
//   {
//     id: '25',
//     uri: 'https://i.pravatar.cc/300?img=25',
//     type: 'image',
//     name: 'Portrait 25',
//   },
//   {
//     id: '26',
//     uri: 'https://i.pravatar.cc/300?img=26',
//     type: 'image',
//     name: 'Portrait 26',
//   },
//   {
//     id: '27',
//     uri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4',
//     type: 'video',
//     duration: 15,
//     name: 'Subaru Outback',
//   },
//   {
//     id: '28',
//     uri: 'https://i.pravatar.cc/300?img=28',
//     type: 'image',
//     name: 'Portrait 28',
//   },
//   {
//     id: '29',
//     uri: 'https://i.pravatar.cc/300?img=29',
//     type: 'image',
//     name: 'Portrait 29',
//   },
//   {
//     id: '30',
//     uri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
//     type: 'video',
//     duration: 734,
//     name: 'Tears of Steel',
//   },
//   {
//     id: '31',
//     uri: 'https://i.pravatar.cc/300?img=31',
//     type: 'image',
//     name: 'Portrait 31',
//   },
//   {
//     id: '32',
//     uri: 'https://i.pravatar.cc/300?img=32',
//     type: 'image',
//     name: 'Portrait 32',
//   },
//   {
//     id: '33',
//     uri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/VolkswagenGTIReview.mp4',
//     type: 'video',
//     duration: 15,
//     name: 'VW GTI Review',
//   },
//   {
//     id: '34',
//     uri: 'https://i.pravatar.cc/300?img=34',
//     type: 'image',
//     name: 'Portrait 34',
//   },
//   {
//     id: '35',
//     uri: 'https://i.pravatar.cc/300?img=35',
//     type: 'image',
//     name: 'Portrait 35',
//   },
//   {
//     id: '36',
//     uri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WhatCarCanYouGetForAGrand.mp4',
//     type: 'video',
//     duration: 15,
//     name: 'Budget Car Guide',
//   },
//   {
//     id: '37',
//     uri: 'https://i.pravatar.cc/300?img=37',
//     type: 'image',
//     name: 'Portrait 37',
//   },
//   {
//     id: '38',
//     uri: 'https://i.pravatar.cc/300?img=38',
//     type: 'image',
//     name: 'Portrait 38',
//   },
//   {
//     id: '39',
//     uri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
//     type: 'video',
//     duration: 596,
//     name: 'Big Buck Bunny 2',
//   },
//   {
//     id: '40',
//     uri: 'https://i.pravatar.cc/300?img=40',
//     type: 'image',
//     name: 'Portrait 40',
//   },
//   {
//     id: '41',
//     uri: 'https://i.pravatar.cc/300?img=41',
//     type: 'image',
//     name: 'Portrait 41',
//   },
//   {
//     id: '42',
//     uri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
//     type: 'video',
//     duration: 653,
//     name: 'Elephants Dream 2',
//   },
//   {
//     id: '43',
//     uri: 'https://i.pravatar.cc/300?img=43',
//     type: 'image',
//     name: 'Portrait 43',
//   },
//   {
//     id: '44',
//     uri: 'https://i.pravatar.cc/300?img=44',
//     type: 'image',
//     name: 'Portrait 44',
//   },
//   {
//     id: '45',
//     uri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
//     type: 'video',
//     duration: 15,
//     name: 'For Bigger Blazes 2',
//   },
//   {
//     id: '46',
//     uri: 'https://i.pravatar.cc/300?img=46',
//     type: 'image',
//     name: 'Portrait 46',
//   },
//   {
//     id: '47',
//     uri: 'https://i.pravatar.cc/300?img=47',
//     type: 'image',
//     name: 'Portrait 47',
//   },
//   {
//     id: '48',
//     uri: 'https://i.pravatar.cc/300?img=48',
//     type: 'video',
//     duration: 112,
//     name: 'Short Video',
//   },
// ];

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function mapApiMediaToItem(raw: any, index: number, chatId: string): MediaItem {
  const url = raw.url ?? raw.uri ?? '';
  const typeStr = (raw.type ?? raw.message_type ?? '').toUpperCase();
  const isVideo = typeStr === 'VIDEO' || typeStr === 'video';
  return {
    id: raw.id ?? `${chatId}-media-${index}`,
    uri: url,
    type: isVideo ? 'video' : 'image',
    duration: raw.duration_seconds ?? raw.duration,
    thumbnail: raw.thumbnail_url ?? raw.thumbnail,
    name: raw.name ?? raw.file_name,
  };
}

export function MediaData({ searchText, chats, onChatPress }: SearchResultsProps) {
  const navigation = useNavigation<ChatsStackScreenProps<'Forward'>['navigation']>();
  const [selectedMedia, setSelectedMedia] = useState<MediaItem | null>(null);
  const [isMediaViewerVisible, setIsMediaViewerVisible] = useState(false);
  const [selectedMediaIds, setSelectedMediaIds] = useState<string[]>([]);
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
  const [mediaData, setMediaData] = useState<MediaItem[]>([]);
  const [mediaToForward, setMediaToForward] = useState<MediaItem | null>(null);
  const bottomSheetRef = useRef<BottomSheetModal>(null);
  const deletedIdsRef = useRef<Set<string>>(new Set());
  const socialSheetRef = useRef<BottomSheetModal>(null);

  useEffect(() => {
    const subscription = DeviceEventEmitter.addListener(
      FORWARD_COMPLETE_EVENT,
      () => {
        setSelectedMediaIds([]);
      }
    );

    return () => {
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    if (!chats?.length) {
      setMediaData([]);
      return;
    }
    let cancelled = false;
    const limit = 25;
    const chatsToFetch = Array.isArray(chats) ? chats.slice(0, limit) : [];
    (async () => {
      const aggregated: MediaItem[] = [];
      for (const chat of chatsToFetch) {
        if (cancelled) break;
        const chatId = chat.id ?? (chat as any).chatId;
        const isGroup = !!(chat as any).isGroup;
        if (!chatId) continue;
        try {
          const response = isGroup
            ? await getProfileContentGroupWithCache(chatId, 'media', { limit: 50 })
            : await getProfileContentWithCache(chatId, 'media', { limit: 50 });
          const rawItems =
            (response?.data as any)?.items ??
            (response as any)?.items ??
            (Array.isArray((response as any)?.data) ? (response as any).data : []);
          const items = Array.isArray(rawItems) ? rawItems : [];
          items.forEach((item: any, index: number) => {
            const mapped = mapApiMediaToItem(item, index, chatId);
            if (mapped.uri) aggregated.push(mapped);
          });
        } catch {
          // skip failed chat
        }
      }
      if (!cancelled) setMediaData(aggregated);
    })();
    return () => { cancelled = true; };
  }, [chats]);

  const toggleMediaSelection = useCallback((mediaId: string) => {
    setSelectedMediaIds((prev) => {
      if (prev.includes(mediaId)) {
        return prev.filter((id) => id !== mediaId);
      } else {
        return [...prev, mediaId];
      }
    });
  }, []);

  const handleForwardFromViewer = useCallback((media: MediaItem) => {
    console.log('[SearchResults] Forwarding from viewer:', media);
    setMediaToForward(media);
    setSelectedMedia(null);
    requestAnimationFrame(() => {
      bottomSheetRef.current?.present();
    });
  }, []);

  const handleUploadFromViewer = useCallback((media: MediaItem) => {
    console.log('[SearchResults] Opening social media sheet for:', media);
    // Close the viewer first for a smooth transition
    setIsMediaViewerVisible(false);
    setSelectedMedia(null);
    // Then present the social media sheet
    requestAnimationFrame(() => {
      socialSheetRef.current?.present();
    });
  }, []);

  const filteredMediaData = useMemo(() => {
    let filtered = mediaData.filter(item => !deletedIdsRef.current.has(item.id));

    if (searchText && searchText.trim()) {
      const searchLower = searchText.toLowerCase();
      filtered = filtered.filter(item => {
        // 1. Search by name
        const nameMatch = item.name?.toLowerCase().includes(searchLower);

        // 2. Search by ID
        const idMatch = item.id.toLowerCase().includes(searchLower);

        // 3. Search by duration (both raw seconds and formatted string)
        let durationMatch = false;
        if (item.duration !== undefined) {
          const durationSeconds = item.duration.toString(); // e.g., "596"
          const formattedDuration = formatDuration(item.duration); // e.g., "9:56"
          durationMatch = durationSeconds.includes(searchLower) || formattedDuration.includes(searchText);
        }

        return nameMatch || idMatch || durationMatch;
      });
    }

    return filtered;
  }, [mediaData, searchText]);

  const handleMediaPress = useCallback((item: MediaItem) => {
    const selectionMode = selectedMediaIds.length > 0;

    if (selectionMode) {
      // If already in selection mode → toggle this media
      toggleMediaSelection(item.id);
    } else {
      // No selection → open media viewer
      console.log('[SearchResults] Opening media viewer for:', item.id, item.type);
      setSelectedMedia(item);
      requestAnimationFrame(() => {
        setIsMediaViewerVisible(true);
      });
    }
  }, [selectedMediaIds, toggleMediaSelection]);

  const handleMediaLongPress = useCallback((item: MediaItem) => {
    toggleMediaSelection(item.id);
  }, [toggleMediaSelection]);

  async function shareSelectedMedia(
    selectedMediaIds: string[],
    mediaData: MediaItem[],
    setSelectedMediaIds: React.Dispatch<React.SetStateAction<string[]>>
  ) {
    console.log('[SearchResults] Share selected:', selectedMediaIds);

    try {
      const selectedMediaItems = mediaData.filter(item =>
        selectedMediaIds.includes(item.id)
      );

      if (selectedMediaItems.length === 0) return;

      // Download all selected media to temporary files
      const downloadPromises = selectedMediaItems.map(async (item) => {
        try {
          const urlParts = item.uri.split('/');
          const fileName = urlParts[urlParts.length - 1]?.split('?')[0] || `media_${item.id}`;
          const extension = item.type === 'video' ? '.mp4' : '.jpg';
          const safeFileName = fileName.includes('.') ? fileName : `${fileName}${extension}`;
          const localPath = `${RNFS.TemporaryDirectoryPath}/${Date.now()}_${safeFileName}`;

          const downloadResult = await RNFS.downloadFile({
            fromUrl: item.uri,
            toFile: localPath,
          }).promise;

          if (downloadResult.statusCode === 200) {
            const fileUri = Platform.OS === 'ios' ? localPath : `file://${localPath}`;
            return { ...item, localUri: fileUri };
          }
          throw new Error(`Download failed with status ${downloadResult.statusCode}`);
        } catch (error) {
          console.error(`[SearchResults] Failed to download ${item.uri}:`, error);
          return { ...item, localUri: item.uri };
        }
      });

      const downloadedItems = await Promise.all(downloadPromises);

      // Prepare share options
      const shareOptions: any = {
        title: downloadedItems.length === 1
          ? 'Share media'
          : `${downloadedItems.length} photos AlemX`,
        subject: 'alemx.io',
      };

      if (downloadedItems.length === 1) {
        const item = downloadedItems[0];
        shareOptions.url = item.localUri;
        shareOptions.type = item.type === 'video' ? 'video/mp4' : 'image/jpeg';
        shareOptions.message = 'alemx.io';
      } else {
        const imageItems = downloadedItems.filter(item => item.type === 'image');
        const videoItems = downloadedItems.filter(item => item.type === 'video');

        if (imageItems.length > 0) {
          shareOptions.urls = imageItems.map(item => item.localUri);
          shareOptions.type = 'image/jpeg';
        } else if (videoItems.length > 0) {
          shareOptions.urls = videoItems.map(item => item.localUri);
          shareOptions.type = 'video/mp4';
        }

        shareOptions.message = `${downloadedItems.length} photos AlemX\nalemx.io`;
      }

      await Share.open(shareOptions);

      // Cleanup temporary files after 5s
      setTimeout(async () => {
        try {
          for (const item of downloadedItems) {
            if (item.localUri && item.localUri.startsWith(RNFS.TemporaryDirectoryPath)) {
              const filePath = item.localUri.replace('file://', '');
              if (await RNFS.exists(filePath)) {
                await RNFS.unlink(filePath);
              }
            }
          }
        } catch (cleanupError) {
          console.error('[SearchResults] Error cleaning up temp files:', cleanupError);
        }
      }, 5000);

      // Reset selection
      setSelectedMediaIds([]);
    } catch (error: any) {
      if (error?.message !== 'User did not share' && error?.message !== 'Share: User cancelled') {
        console.error('[SearchResults] Share error:', error);
      }
    }
  }


  return (
    <View className='flex-1'>
      <View style={{ flex: 1, width: '100%', minHeight: 400, backgroundColor: COLORS.primaryBg }}>
        {!filteredMediaData || filteredMediaData.length === 0 ? (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: 40 }}>
            <Text style={{ color: COLORS.gray50, fontSize: 16, fontFamily: 'Inter' }}>No media found</Text>
          </View>
        ) : (
          <MediaGrid
            media={filteredMediaData}
            selectedIds={selectedMediaIds}
            selectionMode={selectedMediaIds.length > 0}
            onMediaPress={handleMediaPress}
            onMediaLongPress={handleMediaLongPress}
          />
        )}
      </View>

      {selectedMediaIds.length > 0 && (
        <BottomSelectionBar
          handleDeleteSelected={() => {
            setIsDeleteModalVisible(true);
          }}
          handleUploadSelected={() =>
            shareSelectedMedia(selectedMediaIds, mediaData, setSelectedMediaIds)
          }
          handleForwardSelected={() => {

            const itemsToForward = mediaData.filter(item =>
              selectedMediaIds.includes(item.id)
            );
            if (itemsToForward.length === 0) return;

            setMediaToForward(null);
            requestAnimationFrame(() => {
              bottomSheetRef.current?.present();
            });
          }}
        />
      )}


      <MediaViewer
        visible={isMediaViewerVisible && selectedMedia !== null}
        media={selectedMedia}
        navigation={navigation}
        onForwardOpen={handleForwardFromViewer}
        onUploadOpen={handleUploadFromViewer}
        onClose={() => {
          setIsMediaViewerVisible(false);
          setTimeout(() => {
            setSelectedMedia(null);
          }, 300);
        }}
        onForward={() => {
          if (selectedMedia?.id) {
            console.log('[SearchResults] Forward from viewer:', selectedMedia.id);
            setIsMediaViewerVisible(false);
            navigation.navigate('Forward', { mediaIds: [selectedMedia.id] });
            setTimeout(() => {
              setSelectedMedia(null);
            }, 300);
          }
        }}
        onSelect={(mediaId) => {
          setIsMediaViewerVisible(false);
          setSelectedMedia(null);
          toggleMediaSelection(mediaId);
        }}
        onDelete={() => {
          if (selectedMedia?.id) {
            console.log('[SearchResults] Deleting media from viewer:', selectedMedia.id);
            deletedIdsRef.current.add(selectedMedia.id);
            setMediaData((prev) => prev.filter((item) => item.id !== selectedMedia.id));
            setSelectedMediaIds((prev) => prev.filter((id) => id !== selectedMedia.id));
            setIsMediaViewerVisible(false);
            setTimeout(() => {
              setSelectedMedia(null);
            }, 300);
          }
        }}
      />

      <DeleteChatConfirmation
        visible={isDeleteModalVisible}
        onClose={() => setIsDeleteModalVisible(false)}
        onConfirm={() => {
          selectedMediaIds.forEach(id => {
            deletedIdsRef.current.add(id);
          });
          setMediaData((prev) => {
            const idsToDelete = new Set(selectedMediaIds);
            return prev.filter((item) => !idsToDelete.has(item.id));
          });
          setSelectedMediaIds([]);
          setIsDeleteModalVisible(false)
        }}
        deleteText='Delete for me'
        showHeader={false}
      />

      <ForwardActionSheet
        ref={bottomSheetRef}
        navigation={navigation}
        selectedVoices={selectedMediaIds}
        onSendSuccess={() => {
          console.log('Media forwarded successfully!');
          setMediaToForward(null);
        }}
      />

      {/* Mock data commented out – use real data only (except Links tab) */}
      <SocialMediaModal
        ref={socialSheetRef}
        chats={[]}
      />
    </View>
  );

  function newFunction(shareOptions: any, item: { localUri: string; id: string; uri: string; type: "image" | "video"; duration?: number; thumbnail?: string; }) {
    shareOptions.type = item.type === 'video' ? 'video/mp4' : 'image/jpeg';
  }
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
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
