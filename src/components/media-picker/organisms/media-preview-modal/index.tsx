import React from 'react';
import { Modal, View, ScrollView, ActivityIndicator } from 'react-native';
import TextPrimary from 'components/typography/text-primary';
import DocumentIcon from 'assets/svgs/file-icon.svg';
import DocumentIcon2 from 'assets/svgs/document-icon-2.svg';
import VideoPlayIcon from 'assets/svgs/video-play.svg';
import { getFileIconVariant } from 'lib/utils/file-icon-variant';
import { PreviewHeader } from 'components/media-picker/molecules/preview-header';
import { EditingOptionButton } from 'components/media-picker/molecules/editing-option-button';
import { CaptionSendBar } from 'components/media-picker/molecules/caption-send-bar';
import EnhanceIcon from 'assets/svgs/enhanceImgIcon.svg';
import CropIcon from 'assets/svgs/cropImgIcon.svg';
import FilterIcon from 'assets/svgs/filterImgIcon.svg';
import type { MediaItem } from 'components/media-picker/types';

interface MediaPreviewModalProps {
  visible: boolean;
  onClose: () => void;
  chatName?: string;
  /** Badge number in header (e.g. current index or file count) */
  badgeCount?: number | null;
  /** When set, show file list instead of image preview */
  previewFileItems: MediaItem[] | null;
  /** Image/video preview area (FlatList or single view) - rendered when !previewFileItems?.length */
  imagePreviewContent: React.ReactNode;
  /** Show editing bar (Enhance, Crop, Filters, Text) */
  showEditingBar: boolean;
  isEditing: boolean;
  onEnhance: () => void;
  onCrop: () => void;
  onFilters: () => void;
  onText: () => void;
  caption: string;
  onCaptionChange: (text: string) => void;
  onCaptionContentSizeChange?: (event: any) => void;
  onSend: () => void;
  rightAccessory?: React.ReactNode;
}

export function MediaPreviewModal({
  visible,
  onClose,
  chatName = 'Chat',
  badgeCount,
  previewFileItems,
  imagePreviewContent,
  showEditingBar,
  isEditing,
  onEnhance,
  onCrop,
  onFilters,
  onText,
  caption,
  onCaptionChange,
  onCaptionContentSizeChange,
  onSend,
  rightAccessory,
}: MediaPreviewModalProps) {
  const hasFileList =
    previewFileItems != null && previewFileItems.length > 0;

  const DOCUMENT2_BG = '#DB00A41A';

  function formatSize(bytes?: number): string {
    if (bytes == null || bytes < 0) return '';
    if (bytes >= 1024 * 1024)
      return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${bytes} B`;
  }

  return (
    <Modal
      visible={visible}
      transparent={false}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-blue-5">
        <PreviewHeader
          onBack={onClose}
          title={chatName}
          badgeCount={badgeCount}
        />

        {hasFileList && (
          <ScrollView
            className="flex-1"
            contentContainerStyle={{ padding: 16, paddingBottom: 24 }}
          >
            {previewFileItems!.map((file, index) => {
              const iconVariant = getFileIconVariant({
                fileName: file.fileName,
                fileType: file.type,
                mediaType: file.mediaType,
                fileUrl: file.uri,
              });
              const iconEl =
                iconVariant === 'video' ? (
                  <View className="w-12 h-12 rounded-lg justify-center items-center" style={{ backgroundColor: 'rgba(104, 164, 255, 0.15)' }}>
                    <VideoPlayIcon width={28} height={28} color="#FFFFFF" />
                  </View>
                ) : iconVariant === 'document' ? (
                  <View className="w-12 h-12 rounded-lg justify-center items-center bg-[#49B9191A]">
                    <DocumentIcon width={28} height={28} />
                  </View>
                ) : (
                  <View className="w-12 h-12 rounded-lg justify-center items-center" style={{ backgroundColor: DOCUMENT2_BG }}>
                    <DocumentIcon2 width={28} height={28} />
                  </View>
                );
              return (
              <View
                key={file.id}
                className={`flex-row items-center py-3.5 ${
                  index < previewFileItems!.length - 1
                    ? 'border-b border-gray-2'
                    : ''
                }`}
              >
                {iconEl}
                <View className="flex-1 ml-4">
                  <TextPrimary
                    className="text-white text-base font-medium"
                    numberOfLines={2}
                  >
                    {file.fileName || 'File'}
                  </TextPrimary>
                  <TextPrimary className="text-gray-50 text-[13px] mt-1">
                    {formatSize(file.fileSize)}
                  </TextPrimary>
                </View>
              </View>
              );
            })}
          </ScrollView>
        )}

        {!hasFileList && (
          <View className="flex-1 bg-[#131420] justify-center items-center relative">
            {imagePreviewContent}
          </View>
        )}

        {!hasFileList && showEditingBar && (
          <View className="flex-row justify-around items-center py-5 px-5 bg-blue-5">
            <EditingOptionButton
              icon={<EnhanceIcon width={20} height={20} color={isEditing ? '#666666' : '#FFFFFF'} />}
              label="Enhance"
              onPress={onEnhance}
              disabled={isEditing}
            />
            <EditingOptionButton
              icon={<CropIcon width={20} height={20} color={isEditing ? '#666666' : '#FFFFFF'} />}
              label="Crop"
              onPress={onCrop}
              disabled={isEditing}
            />
            <EditingOptionButton
              icon={<FilterIcon width={20} height={20} color={isEditing ? '#666666' : '#FFFFFF'} />}
              label="Filters"
              onPress={onFilters}
              disabled={isEditing}
            />
            <EditingOptionButton
              icon={
                <TextPrimary
                  className={`text-lg font-medium ${isEditing ? 'text-gray-400' : 'text-white'}`}
                >
                  Aa
                </TextPrimary>
              }
              label="Text"
              onPress={onText}
              disabled={isEditing}
            />
          </View>
        )}

        {isEditing && (
          <View className="absolute top-0 left-0 right-0 bottom-0 bg-black/70 justify-center items-center z-[999]">
            <ActivityIndicator size="large" color="#FF3B30" />
            <TextPrimary className="text-white text-base font-medium mt-4">
              Opening editor...
            </TextPrimary>
          </View>
        )}

        <CaptionSendBar
          caption={caption}
          onCaptionChange={onCaptionChange}
          onContentSizeChange={onCaptionContentSizeChange}
          onBack={onClose}
          onSend={onSend}
          rightAccessory={rightAccessory}
        />
      </View>
    </Modal>
  );
}
