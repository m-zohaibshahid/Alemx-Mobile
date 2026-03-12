import React from 'react';
import { View, ScrollView } from 'react-native';
import TextPrimary from 'components/typography/text-primary';
import TextSecondary from 'components/typography/text-secondary';
import GalleryIcon from 'assets/svgs/gallery.svg';
import FileIcon from 'assets/svgs/file.svg';
import { FileOptionButton } from 'components/media-picker/molecules/file-option-button';
import { RecentFileRow, type RecentFileItemShape } from 'components/media-picker/molecules/recent-file-row';
import { BottomSheetScrollView } from '@gorhom/bottom-sheet';

interface FilesTabContentProps {
  showGalleryTab: boolean;
  showFilesTab: boolean;
  recentlySentFiles: RecentFileItemShape[];
  searchQuery?: string;
  onSelectFromGallery: () => void;
  onSelectFromFiles: () => void;
  onRecentFilePress: (file: RecentFileItemShape) => void;
}

export function FilesTabContent({
  showGalleryTab,
  showFilesTab,
  recentlySentFiles,
  searchQuery,
  onSelectFromGallery,
  onSelectFromFiles,
  onRecentFilePress,
}: FilesTabContentProps) {
  const isEmpty = recentlySentFiles.length === 0;
  const emptyMessage =
    searchQuery?.trim()
      ? 'No files match your search'
      : 'No files sent yet in this chat';

  return (
    <View className="flex-1 py-2.5 px-5">
      <View className="items-center justify-between bg-[#1c2034] rounded-2xl">
        {showGalleryTab && (
          <FileOptionButton
            icon={<GalleryIcon width={24} height={24} color="#FFFFFF" />}
            label="Select from Gallery"
            onPress={onSelectFromGallery}
            showBorder={showGalleryTab && showFilesTab}
          />
        )}
        {showFilesTab && (
          <FileOptionButton
            icon={<FileIcon width={24} height={24} color="#FFFFFF" />}
            label="Select from Files"
            onPress={onSelectFromFiles}
          />
        )}
      </View>

      <View className="flex-1 mt-6">
        <TextPrimary className="text-[#8E8E93] text-xs font-semibold mb-4 uppercase">
          RECENTLY SENT FILES
        </TextPrimary>
        <BottomSheetScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={true}
        >
          <View className="bg-[#1c2034] rounded-2xl">
            {isEmpty ? (
              <View className="flex-row items-center px-4 py-4">
                <TextSecondary className="text-[#8E8E93] text-sm">
                  {emptyMessage}
                </TextSecondary>
              </View>
            ) : (
              recentlySentFiles.map((file, index) => (
                <RecentFileRow
                  key={file.id}
                  file={file}
                  isLast={index === recentlySentFiles.length - 1}
                  onPress={() => onRecentFilePress(file)}
                  searchQuery={searchQuery}
                />
              ))
            )}
          </View>
        </BottomSheetScrollView>
      </View>
    </View>
  );
}
