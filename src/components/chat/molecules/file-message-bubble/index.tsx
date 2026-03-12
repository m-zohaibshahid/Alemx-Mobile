import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Image, Text, Animated, Linking } from 'react-native';
import { useDoubleTapToReact } from 'hooks/useDoubleTapToReact';
import FastImage from 'react-native-fast-image';
import TextPrimary from 'components/typography/text-primary';
import TextSecondary from 'components/typography/text-secondary';
import { StatusIcon } from 'components/chat/atoms/status-icon';
import { CircularProgress } from 'components/chat/atoms/circular-progress';
import RadioButtonIcon from 'assets/svgs/radio-button.svg';
import DocumentIcon from 'assets/svgs/file-icon.svg';
import DocumentIcon2 from 'assets/svgs/document-icon-2.svg';
import VideoPlayIcon from 'assets/svgs/video-play.svg';
import RadioButtonSelectedIcon from 'assets/svgs/radio-button-selected.svg';
import { getFileIconVariant } from 'lib/utils/file-icon-variant';
import { parseLinks } from 'lib/utils/parseLinks';
import { Avatar } from 'components/chat/atoms/avatar';
import { COLORS } from 'lib/colors';
import SentArrow from 'assets/images/sent-arrow.png';
import ReceivedArrow from 'assets/images/receive-arrow.png';
import { ReactionGroup } from 'components/chat/molecules/media-message-bubble/components/ReactionGroup';
import type { Reaction } from 'components/chat/molecules/media-message-bubble/types';

export interface FileMessageBubbleProps {
  fileName: string;
  fileUrl?: string;
  fileSize?: number;
  fileType?: string; // PDF, PNG, DOCX, etc.
  timestamp: string;
  isSent: boolean;
  isRead?: boolean;
  isEdited?: boolean;
  status?: 'PENDING' | 'SENT' | 'DELIVERED' | 'READ';
  /** Upload progress 0–1 when status is PENDING; shown as circular progress. */
  uploadProgress?: number;
  onPress?: (event: any) => void;
  onLongPress?: (event: any) => void;
  onFilePress?: () => void;
  isSelectionMode?: boolean;
  isSelected?: boolean;
  onSelectPress?: () => void;
  isHighlighted?: boolean;
  isGroupChat?: boolean;
  senderAvatar?: string;
  senderName?: string;
  senderId?: string;
  onAvatarPress?: (senderId: string) => void;
  /** Called when user double-taps (to add heart reaction). */
  onDoubleTap?: () => void;
  reactions?: Reaction[];
  reactionsEnabled?: boolean;
  /** Optional caption (same as media messages). */
  caption?: string;
  /** When true, long-press overlay is shown (hides arrow for cleaner look). */
  longPressOverlayVisible?: boolean;
}

/**
 * Format file size in bytes to human readable format (e.g., 1.2 MB)
 */
function formatFileSize(bytes?: number): string {
  if (!bytes || bytes === 0) return '0 B';

  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
}

/**
 * Get file extension from filename
 */
function getFileExtension(fileName: string): string {
  const parts = fileName.split('.');
  return parts.length > 1 ? parts[parts.length - 1].toUpperCase() : '';
}

/**
 * Check if file is an image based on extension
 */
function isImageFile(fileName: string, fileType?: string): boolean {
  const imageExtensions = ['PNG', 'JPG', 'JPEG', 'GIF', 'WEBP', 'BMP', 'SVG'];
  const ext = fileType || getFileExtension(fileName);
  return imageExtensions.includes(ext.toUpperCase());
}

export function FileMessageBubble({
  fileName,
  fileUrl,
  fileSize,
  fileType,
  timestamp,
  isSent,
  isRead = false,
  isEdited = false,
  status,
  uploadProgress,
  onPress,
  onLongPress,
  onFilePress,
  isSelectionMode = false,
  isSelected = false,
  onSelectPress,
  isHighlighted = false,
  isGroupChat = false,
  senderAvatar,
  senderName,
  senderId,
  onAvatarPress,
  onDoubleTap,
  reactions = [],
  reactionsEnabled = true,
  caption,
  longPressOverlayVisible = false,
}: FileMessageBubbleProps) {
  const highlightAnim = useRef(new Animated.Value(0)).current;
  const handleFilePress = useCallback(
    (event?: any) => {
      if (event) {
        event.stopPropagation?.();
      }
      if (onFilePress) {
        onFilePress();
      } else if (fileUrl) {
        Linking.openURL(fileUrl).catch(err => {
          console.error('Failed to open file:', err);
        });
      }
    },
    [onFilePress, fileUrl]
  );
  const { onPress: wrappedOnPress, onLongPress: wrappedOnLongPress } = useDoubleTapToReact(
    handleFilePress as (event: any) => void,
    onLongPress,
    onDoubleTap ?? undefined
  );
  const isImage = isImageFile(fileName, fileType);
  const iconVariant = fileUrl ? getFileIconVariant({ fileName, fileType, fileUrl }) : 'document2';
  const displayFileType = fileType || getFileExtension(fileName);
  const displayFileSize = formatFileSize(fileSize);

  useEffect(() => {
    if (isHighlighted) {
      Animated.sequence([
        Animated.timing(highlightAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(highlightAnim, {
          toValue: 0,
          duration: 1700,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      highlightAnim.setValue(0);
    }
  }, [isHighlighted, highlightAnim]);

  const captionParts = useMemo(() => (caption ? parseLinks(caption) : []), [caption]);

  return (
    <View
      style={[
        styles.container,
        isSent ? styles.sentContainer : styles.receivedContainer
      ]}>
      {isHighlighted && (
        <Animated.View
          style={[
            styles.highlightOverlay,
            {
              opacity: highlightAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0, 0.3]
              })
            }
          ]}
          pointerEvents="none"
        />
      )}
      {isSelectionMode && !isSent && (
        <TouchableOpacity
          onPress={onSelectPress}
          style={{ marginRight: 12 }}
          activeOpacity={0.7}>
          {isSelected ? (
            <RadioButtonSelectedIcon width={24} height={24} />
          ) : (
            <RadioButtonIcon width={24} height={24} />
          )}
        </TouchableOpacity>
      )}
      {isGroupChat && !isSent && (
        <View style={styles.avatarContainer}>
          {onAvatarPress && senderId ? (
            <TouchableOpacity onPress={() => onAvatarPress(senderId)} activeOpacity={0.7}>
              <Avatar uri={senderAvatar} size={32} name={senderName} />
            </TouchableOpacity>
          ) : (
            <Avatar uri={senderAvatar} size={32} name={senderName} />
          )}
        </View>
      )}
      <View style={styles.bubbleWrapper}>
        <TouchableOpacity
          onPress={isSelectionMode && onSelectPress ? onSelectPress : wrappedOnPress}
          onLongPress={isSelectionMode ? undefined : wrappedOnLongPress}
          activeOpacity={0.8}
          style={[
            styles.bubble,
            isSent ? styles.sentBubble : styles.receivedBubble
          ]}>
          {isSent && !longPressOverlayVisible && (
            <Image source={SentArrow} style={styles.sentArrow} />
          )}
          {!isSent && !isGroupChat && !isSelectionMode && !longPressOverlayVisible && (
            <Image source={ReceivedArrow} style={styles.receivedArrow} />
          )}
          {isGroupChat && !isSent && senderName && (
            <TextPrimary className='text-xs font-inter font-semibold text-white mb-1' style={styles.senderName}>
              {senderName}
            </TextPrimary>
          )}

          <View style={styles.fileContainer}>
            {/* File Icon/Thumbnail */}
            <View style={styles.iconContainer}>
              {isImage && fileUrl ? (
                (fileUrl.startsWith('http://') || fileUrl.startsWith('https://')) ? (
                  <FastImage
                    source={{
                      uri: fileUrl,
                      cache: FastImage.cacheControl.immutable,
                      priority: FastImage.priority.high,
                    }}
                    style={styles.imageThumbnail}
                    resizeMode={FastImage.resizeMode.cover}
                  />
                ) : (
                  <Image
                    source={{
                      uri: fileUrl,
                      cache: 'immutable' as any,
                    }}
                    style={styles.imageThumbnail}
                    resizeMode="cover"
                  />
                )) : (
                <View style={styles.documentIconContainer}>
                  {iconVariant === 'video' && (
                    <View style={styles.videoIconWrapper}>
                      <VideoPlayIcon width={17} height={17} color="#FFFFFF" />
                    </View>
                  )}
                  {iconVariant === 'document' && (
                    <View style={styles.documentIcon}>
                      <DocumentIcon width={17} height={17} />
                    </View>
                  )}
                  {iconVariant === 'document2' && (
                    <View style={styles.documentIcon2Wrapper}>
                      <DocumentIcon2 width={17} height={17} />
                    </View>
                  )}
                </View>
              )}
            </View>

            {/* File Info */}
            <View style={styles.fileInfo}>
              <TextPrimary
                className='text-base font-inter font-regular text-white'
                numberOfLines={1}
                style={styles.fileName}
              >
                {fileName}
              </TextPrimary>
              <TextSecondary
                className='font-inter font-regular text-txt-dm-secondary'
                style={styles.fileMeta}
                numberOfLines={1}

              >
                {displayFileType} • {displayFileSize}
              </TextSecondary>
            </View>
          </View>

          {caption ? (
            <View style={styles.captionContainer}>
              <Text style={styles.captionText}>
                {captionParts.map((part, index) =>
                  part.isLink && part.url ? (
                    <Text
                      key={`link-${index}`}
                      style={[styles.captionText, { color: '#4A9EFF', textDecorationLine: 'underline' }]}
                      onPress={(e) => {
                        e?.stopPropagation?.();
                        Linking.openURL(part.url!).catch(() => {});
                      }}
                    >
                      {part.text}
                    </Text>
                  ) : (
                    <Text key={`text-${index}`} style={styles.captionText}>
                      {part.text}
                    </Text>
                  )
                )}
              </Text>
            </View>
          ) : null}

          {reactionsEnabled && reactions.length > 0 && (
            <View style={styles.reactionsContainer}>
              {reactions.map((reaction) => (
                <ReactionGroup
                  key={reaction.reaction_value}
                  emoji={reaction.reaction_value}
                  users={reaction.users}
                  count={reaction.count}
                />
              ))}
            </View>
          )}

          <View style={styles.footer}>
            <TextSecondary className='font-inter font-regular text-txt-dm-secondary' style={{ fontSize: 11 }}>
              {timestamp}
            </TextSecondary>
            {isSent && (() => {
              if (status === 'PENDING') {
                const progressValue = typeof uploadProgress === 'number' ? Math.max(0, Math.min(1, uploadProgress)) : undefined;
                if (progressValue !== undefined && progressValue >= 1) {
                  return (
                    <View style={styles.statusIcon}>
                      <StatusIcon status="SENT" />
                    </View>
                  );
                }
                const isIndeterminate = progressValue === undefined || progressValue === 0;
                return (
                  <View style={styles.uploadIndicator} pointerEvents="none">
                    <CircularProgress
                      progress={progressValue !== undefined ? progressValue * 100 : 0}
                      size={20}
                      strokeWidth={2}
                      progressColor={COLORS.primary}
                      trackColor="rgba(255, 255, 255, 0.3)"
                      showLabel={!isIndeterminate}
                      labelColor="#FFFFFF"
                      indeterminate={isIndeterminate}
                    />
                  </View>
                );
              }
              return (
                <View style={styles.statusIcon}>
                  <StatusIcon status={isRead ? 'read' : status === 'DELIVERED' ? 'delivered' : 'sent'} />
                </View>
              );
            })()}
          </View>
        </TouchableOpacity>
      </View>
      {isSelectionMode && isSent && (
        <TouchableOpacity
          onPress={onSelectPress}
          style={{ marginLeft: 12 }}
          activeOpacity={0.7}>
          {isSelected ? (
            <RadioButtonSelectedIcon width={24} height={24} />
          ) : (
            <RadioButtonIcon width={24} height={24} />
          )}
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 4,
    flexDirection: 'row',
    position: 'relative',
    alignItems: 'flex-end',
  },
  sentContainer: {
    justifyContent: 'flex-end',
    paddingHorizontal: 12,
  },
  receivedContainer: {
    justifyContent: 'flex-start',
    paddingHorizontal: 12,
  },
  highlightOverlay: {
    position: 'absolute',
    top: -4,
    left: 0,
    right: 0,
    bottom: -4,
    backgroundColor: '#FFFFFF',
    borderRadius: 4,
    zIndex: 0,
  },
  avatarContainer: {
    marginRight: 8,
  },
  bubbleWrapper: {
    maxWidth: '80%',
    position: 'relative',
  },
  bubble: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    minWidth: 200,
  },
  sentBubble: {
    backgroundColor: '#27283F',
    borderBottomRightRadius: 4,
  },
  receivedBubble: {
    backgroundColor: '#151623',
    borderBottomLeftRadius: 4,
  },
  sentArrow: {
    position: 'absolute',
    bottom: -1,
    right: -5,
    width: 15,
    height: 10,
  },
  receivedArrow: {
    position: 'absolute',
    bottom: -1,
    left: -5,
    width: 15,
    height: 10,
  },
  senderName: {
    marginBottom: 4,
    opacity: 0.9,
  },
  fileContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  iconContainer: {
    width: 36,
    height: 36,
    marginRight: 12,
    borderRadius: 8,
    overflow: 'hidden',
  },
  imageThumbnail: {
    width: '100%',
    height: '100%',
  },
  documentIconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  documentIcon: {
    backgroundColor: '#49B9191A',
    padding: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  documentIcon2Wrapper: {
    backgroundColor: '#DB00A41A',
    padding: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoIconWrapper: {
    backgroundColor: 'rgba(104, 164, 255, 0.15)',
    padding: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fileInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  fileName: {
  },
  fileMeta: {
    fontSize: 13,
  },
  captionContainer: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  captionText: {
    fontSize: 14,
    color: '#FFFFFF',
  },
  reactionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 8,
    paddingBottom: 8,
    gap: 4,
    position: 'absolute',
    bottom: -16,
    left: 4,
    right: 0,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  statusIcon: {
    marginLeft: 4,
  },
  uploadIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 6,
  },
});
