import React from 'react';
import { View, FlatList } from 'react-native';
import { PlaceholderState } from 'components/media-picker/atoms/placeholder-state';
import { PermissionButton } from 'components/media-picker/atoms/permission-button';
import { CameraGridCell } from 'components/media-picker/atoms/camera-grid-cell';
import { MediaGridItem } from 'components/media-picker/molecules/media-grid-item';
import { LoadMoreFooter } from 'components/media-picker/molecules/load-more-footer';
import type { MediaItem } from 'components/media-picker/types';

type CameraPlaceholder = MediaItem & { isCamera?: boolean };

interface GalleryTabContentProps {
  loading: boolean;
  hasPermission: boolean | null;
  media: MediaItem[];
  selected: MediaItem[];
  imageSize: number;
  loadingMore: boolean;
  onItemPress: (item: MediaItem, index: number) => void;
  onSelectionPress: (item: MediaItem, e: any) => void;
  onCameraPress: () => void;
  onGrantPermission: () => void;
  onLoadMore: () => void;
}

export function GalleryTabContent({
  loading,
  hasPermission,
  media,
  selected,
  imageSize,
  loadingMore,
  onItemPress,
  onSelectionPress,
  onCameraPress,
  onGrantPermission,
  onLoadMore,
}: GalleryTabContentProps) {
  if (loading) {
    return (
      <PlaceholderState message="Loading media..." />
    );
  }
  if (hasPermission === false) {
    return (
      <PlaceholderState message="Permission is required to access your media library.">
        <View className="mt-5">
          <PermissionButton onPress={onGrantPermission} />
        </View>
      </PlaceholderState>
    );
  }
  if (
    !loading &&
    media.length === 0 &&
    selected.length === 0
  ) {
    return (
      <PlaceholderState message="No photos found" />
    );
  }

  const data: CameraPlaceholder[] = [
    { id: '__camera__', uri: '', mediaType: 'photo', isCamera: true },
    ...media,
  ];

  return (
    <View className="flex-1 bg-[#1a1a1a] rounded-t-[20px] mt-2.5 overflow-hidden">
      <FlatList
        data={data}
        keyExtractor={(item) => item.id}
        numColumns={3}
        key="grid"
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 20 }}
        showsVerticalScrollIndicator={false}
        renderItem={({ item, index }) => {
          if ((item as CameraPlaceholder).isCamera) {
            return <CameraGridCell onPress={onCameraPress} size={imageSize} />;
          }
          const mediaItem = item as MediaItem;
          const isSelected = selected.some((s) => s.id === mediaItem.id);
          const selectedIndex = selected.findIndex((s) => s.id === mediaItem.id);
          return (
            <MediaGridItem
              item={mediaItem}
              isSelected={isSelected}
              selectedIndex={selectedIndex >= 0 ? selectedIndex : 0}
              imageSize={imageSize}
              onPress={() => onItemPress(mediaItem, index - 1)}
              onSelectionPress={(e) => onSelectionPress(mediaItem, e)}
            />
          );
        }}
        onEndReached={onLoadMore}
        onEndReachedThreshold={0.3}
        ListFooterComponent={loadingMore ? <LoadMoreFooter /> : null}
      />
    </View>
  );
}
