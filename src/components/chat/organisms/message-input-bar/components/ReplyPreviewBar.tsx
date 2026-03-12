import React from 'react';
import { View, TouchableOpacity, Image } from 'react-native';
import TextPrimary from 'components/typography/text-primary';
import ReplyIcon from 'assets/svgs/reply.svg';
import GalleryIcon from 'assets/svgs/gallery.svg';
import VideoIcon from 'assets/svgs/video-play.svg';
import FileIcon from 'assets/svgs/file.svg';
import CloseIcon from 'assets/svgs/close.svg';
import type { ReplyingToMessage } from '../types';

interface ReplyPreviewBarProps {
  message: ReplyingToMessage;
  onCancel: () => void;
}

export function ReplyPreviewBar({ message, onCancel }: ReplyPreviewBarProps) {
  return (
    <>
      <View className="h-px bg-white/10" />
      <View className="flex-row items-center justify-between px-4 pt-3 pb-2">
        <View className="flex-row items-center gap-3 flex-1 min-w-0">
          <ReplyIcon width={20} height={20} color="white" />
          <View className="flex-1 justify-center items-start min-w-0">
            <TextPrimary className="text-base text-white font-regular">
              {message.senderName}
            </TextPrimary>
            {message.replyType ? (
              <View className="flex-row items-center gap-1.5 mt-0.5">
                {message.replyType === 'image' && (
                  <GalleryIcon width={14} height={14} color="#FFFFFF99" />
                )}
                {message.replyType === 'video' && (
                  <VideoIcon width={14} height={14} color="#FFFFFF99" />
                )}
                {message.replyType === 'file' && (
                  <FileIcon width={14} height={14} color="#FFFFFF99" />
                )}
                <TextPrimary
                  className="text-sm text-white/60 font-regular"
                  numberOfLines={1}
                >
                  {message.replyType === 'image'
                    ? 'Photo'
                    : message.replyType === 'video'
                      ? 'Video'
                      : message.replyType === 'file'
                        ? 'File'
                        : message.content}
                </TextPrimary>
              </View>
            ) : (
              <TextPrimary
                className="text-sm text-white/60 font-regular mt-0.5"
                numberOfLines={1}
              >
                {message.content || 'Message'}
              </TextPrimary>
            )}
          </View>
        </View>
        <View className="flex-row items-center gap-2">
          {message.thumbnailUrl ? (
            <View className="relative">
              <Image
                source={{ uri: message.thumbnailUrl }}
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 6,
                  backgroundColor: '#FFFFFF14',
                }}
                resizeMode="cover"
              />
              <TouchableOpacity
                onPress={onCancel}
                activeOpacity={0.7}
                style={{
                  position: 'absolute',
                  top: -6,
                  right: -6,
                  width: 22,
                  height: 22,
                  borderRadius: 11,
                  backgroundColor: '#FFFFFF33',
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <CloseIcon width={12} height={12} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity onPress={onCancel} activeOpacity={0.7}>
              <CloseIcon width={20} height={20} color="#FFFFFF99" />
            </TouchableOpacity>
          )}
        </View>
      </View>
      <View className="h-px bg-white/10" />
    </>
  );
}
