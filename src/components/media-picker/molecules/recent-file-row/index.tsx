import React from 'react';
import { View, TouchableOpacity, Text } from 'react-native';
import FastImage from 'react-native-fast-image';
import TextPrimary from 'components/typography/text-primary';
import DocumentIcon from 'assets/svgs/file-icon.svg';
import DocumentIcon2 from 'assets/svgs/document-icon-2.svg';
import VideoPlayIcon from 'assets/svgs/video-play.svg';
import { getFileIconVariant } from 'lib/utils/file-icon-variant';
import { COLORS } from 'lib/colors';

export interface RecentFileItemShape {
  id: string;
  fileName?: string;
  fileSize?: number;
  fileUrl?: string;
  type?: 'image' | 'video' | 'file';
  mediaId?: string;
  mimeType?: string;
}

interface RecentFileRowProps {
  file: RecentFileItemShape;
  isLast?: boolean;
  onPress: () => void;
  searchQuery?: string;
}

function formatSize(bytes?: number): string {
  if (bytes == null) return '';
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  if (bytes >= 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${bytes} B`;
}

const DOCUMENT2_BG = '#DB00A41A';

function renderFileName(fileName: string, searchQuery?: string) {
  const displayName = fileName || 'File';
  if (!searchQuery?.trim()) {
    return (
      <Text className="text-white text-base font-medium" numberOfLines={1}>
        {displayName}
      </Text>
    );
  }
  const q = searchQuery.trim().toLowerCase();
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = displayName.split(new RegExp(`(${escaped})`, 'gi'));
  return (
    <Text className="text-white text-base font-medium" numberOfLines={1}>
      {parts.map((part, i) =>
        part.toLowerCase() === q ? (
          <Text key={i} style={{ color: COLORS.primary }}>
            {part}
          </Text>
        ) : (
          <Text key={i}>{part}</Text>
        )
      )}
    </Text>
  );
}

export function RecentFileRow({
  file,
  isLast = false,
  onPress,
  searchQuery,
}: RecentFileRowProps) {
  const showThumb = file.type === 'image' && file.fileUrl;
  const iconVariant = getFileIconVariant({
    fileName: file?.fileName,
    mediaType: file?.type === 'video' ? 'video' : undefined,
  });

  const renderIcon = () => {
    if (iconVariant === 'video') {
      return (
        <View className="w-9 h-9 rounded-lg justify-center items-center" style={{ backgroundColor: 'rgba(104, 164, 255, 0.15)' }}>
          <VideoPlayIcon width={24} height={24} color="#FFFFFF" />
        </View>
      );
    }
    if (iconVariant === 'document') {
      return (
        <View className="w-9 h-9 rounded-lg justify-center items-center bg-[#49B9191A]">
          <DocumentIcon width={24} height={24} />
        </View>
      );
    }
    return (
      <View className="w-9 h-9 rounded-lg justify-center items-center" style={{ backgroundColor: DOCUMENT2_BG }}>
        <DocumentIcon2 width={24} height={24} />
      </View>
    );
  };

  return (
    <TouchableOpacity
      className={`flex-row items-center px-4 py-4 ${!isLast ? 'border-b border-[#FFFFFF0D]' : ''}`}
      activeOpacity={0.7}
      onPress={onPress}
    >
      {showThumb ? (
        <View className="w-9 h-9 rounded-lg overflow-hidden">
          <FastImage
            source={{ uri: file.fileUrl }}
            className="w-9 h-9"
            resizeMode={FastImage.resizeMode.cover}
          />
        </View>
      ) : (
        renderIcon()
      )}
      <View className="flex-1 ml-3">
        {renderFileName(file.fileName ?? '', searchQuery)}
        <TextPrimary className="text-[#8E8E93] text-xs">
          {formatSize(file.fileSize)}
        </TextPrimary>
      </View>
    </TouchableOpacity>
  );
}
