import React from 'react';
import { View, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import FastImage from 'react-native-fast-image';
import { COLORS } from 'lib/colors';
import { formatProfileContentTimestamp } from 'lib/utils/date';
import TextPrimary from 'components/typography/text-primary';
import TextSecondary from 'components/typography/text-secondary';
import PlayIcon from 'assets/svgs/video-icon.svg';
import DocumentIcon from 'assets/svgs/file-icon.svg';
import DocumentIcon2 from 'assets/svgs/document-icon-2.svg';
import { getFileIconVariant } from 'lib/utils/file-icon-variant';
import type { Message } from 'store/redux/chatSlice';

export interface FileListItem {
  id: string;
  fileName?: string;
  fileUrl?: string;
  fileSize?: number;
  timestamp?: number;
  thumbnailUrl?: string;
  type?: 'image' | 'video' | 'file';
}

interface FilesListProps {
  files: (Message | FileListItem | ApiFileItem)[];
  onFilePress?: (file: Message | FileListItem | ApiFileItem) => void;
  loading?: boolean;
}

const VIDEO_EXT = new Set(['mp4', 'mov', 'avi', 'mkv', 'webm', 'm4v']);
const IMAGE_EXT = new Set(['jpg', 'jpeg', 'png', 'gif', 'webp', 'heic', 'bmp']);

function getFileType(fileName?: string, url?: string): 'image' | 'video' | 'file' {
  const ext = (fileName ?? url ?? '')
    .split('.')
    .pop()
    ?.toLowerCase();
  if (ext && VIDEO_EXT.has(ext)) return 'video';
  if (ext && IMAGE_EXT.has(ext)) return 'image';
  return 'file';
}

function getFileTypeLabel(fileName?: string, url?: string, type?: 'image' | 'video' | 'file'): string {
  const ext = (fileName ?? url ?? '')
    .split('.')
    .pop()
    ?.toLowerCase();
  if (type === 'image' || (ext && IMAGE_EXT.has(ext))) return 'IMG';
  if (type === 'video' || (ext && VIDEO_EXT.has(ext))) return (ext ?? 'VIDEO').toUpperCase();
  return (ext ?? 'FILE').toUpperCase();
}

function formatFileSize(bytes?: number): string {
  if (bytes == null || bytes === 0) return '—';
  if (bytes >= 1024 * 1024) {
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  }
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function normalizeFile(file: Message | FileListItem | ApiFileItem): FileListItem {
  const msg = file as Message;
  const item = file as FileListItem;
  const api = file as ApiFileItem;
  const fileName = item.fileName ?? msg.fileName ?? api.file_name ?? 'File';
  const fileUrl = item.fileUrl ?? msg.fileUrl ?? (msg as any).url ?? api.media_url ?? api.file_url;
  const rawTs = item.timestamp ?? msg.timestamp ?? api.timestamp;
  const timestamp = rawTs != null ? (typeof rawTs === 'string' ? new Date(rawTs).getTime() : Number(rawTs)) : undefined;
  const type = item.type ?? (api.mime_type?.toLowerCase() === 'image' ? 'image' : api.mime_type?.toLowerCase() === 'video' ? 'video' : undefined) ?? getFileType(fileName, fileUrl);
  const thumbnailUrl = item.thumbnailUrl ?? (type === 'image' ? fileUrl : undefined);
  return {
    id: item.id ?? msg.id ?? api.message_id ?? api.media_id,
    fileName,
    fileUrl,
    fileSize: item.fileSize ?? msg.fileSize ?? api.file_size,
    timestamp,
    thumbnailUrl,
    type,
  };
}

/** API response shape for profile content files */
export interface ApiFileItem {
  chat_id?: string;
  message_id?: string;
  sender_id?: string;
  timestamp?: string | number;
  media_id?: string;
  media_url?: string;
  mime_type?: string;
  file_name?: string;
  file_size?: number;
  file_url?: string;
}

export function FilesList({ files, onFilePress, loading }: FilesListProps) {

  if (loading) {
    return (
      <View style={{ marginTop: "30%", justifyContent: 'center', alignItems: 'center', }}>
        <ActivityIndicator size="small" color={COLORS.primary} />
        <TextSecondary style={{ fontSize: 14, color: '#FFFFFF66', textAlign: 'center', marginTop: 10 }}>
          Loading files...
        </TextSecondary>
      </View>
    );
  }

  if (files.length === 0) {
    return (
      <View style={{ marginTop: "30%", justifyContent: 'center', alignItems: 'center', }}>
        <TextSecondary className="text-txt-dm-secondary">
          No files shared yet
        </TextSecondary>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {files.map((file, index) => {
        const item = normalizeFile(file);
        const typeLabel = getFileTypeLabel(item.fileName, item.fileUrl, item.type);
        const sizeStr = formatFileSize(item.fileSize);
        const timeStr = formatProfileContentTimestamp(item.timestamp);
        const isImage = item.type === 'image';
        const isVideo = item.type === 'video';
        const showThumbnail = isImage && (item.thumbnailUrl ?? item.fileUrl);
        const isLast = index === files.length - 1;
        const iconVariant = getFileIconVariant({
          fileName: item.fileName,
          mediaType: item.type === 'video' ? 'video' : undefined,
        });

        return (
          <>
            <TouchableOpacity
              key={item.id}
              style={[styles.fileItem]}
              activeOpacity={0.7}
              onPress={() => onFilePress?.(file)}
            >
              <View style={styles.leftSection}>
                {showThumbnail ? (
                  <FastImage
                    source={{ uri: item.thumbnailUrl ?? item.fileUrl }}
                    style={styles.thumbnail}
                    resizeMode={FastImage.resizeMode.cover}
                  />
                ) : (
                  <View
                    style={[
                      styles.iconWrapper,
                      iconVariant === 'video' && styles.iconWrapperVideo,
                      iconVariant === 'document' && styles.iconWrapperDoc,
                      iconVariant === 'document2' && styles.iconWrapperDoc2,
                    ]}
                  >
                    {iconVariant === 'video' ? (
                      <PlayIcon width={20} height={20} color={COLORS.lightBlue} />
                    ) : iconVariant === 'document' ? (
                      <DocumentIcon width={20} height={20} color={COLORS.pink60} />
                    ) : (
                      <DocumentIcon2 width={20} height={20} />
                    )}
                  </View>
                )}
              </View>
              <View style={styles.middleSection}>
                <TextPrimary className="text-white text-base" numberOfLines={1}>
                  {item.fileName || 'File'}
                </TextPrimary>
                <TextSecondary className="mt-0.2" style={{ color: '#FFFFFF66' }}>
                  {typeLabel} • {sizeStr}
                </TextSecondary>
              </View>
              <View style={styles.rightSection}>
                <TextSecondary style={{ color: '#FFFFFF66', fontSize: 13 }}>
                  {timeStr}
                </TextSecondary>
              </View>
            </TouchableOpacity>
            {index !== files.length - 1 && <View style={styles.separator} />}
          </>

        );
      })}
    </ScrollView>
  );
}

const ICON_SIZE = 36;
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: '30%',
  },
  fileItem: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  leftSection: {
    marginRight: 12,
    justifyContent: 'center',
  },
  iconWrapper: {
    width: ICON_SIZE,
    height: ICON_SIZE,
    borderRadius: 10,
    backgroundColor: COLORS.brdrPrimaryDm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconWrapperVideo: {
    backgroundColor: '#37C3FF1A',
  },
  iconWrapperDoc: {
    backgroundColor: '#49B9191A',
  },
  iconWrapperDoc2: {
    backgroundColor: '#DB00A41A',
  },
  thumbnail: {
    width: ICON_SIZE,
    height: ICON_SIZE,
    borderRadius: 10,
    backgroundColor: COLORS.brdrPrimaryDm,
  },
  middleSection: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
  },
  rightSection: {
    marginLeft: 8,
  },
  separator: {
    height: 1,
    backgroundColor: COLORS.brdrPrimaryDm,
  },
});
