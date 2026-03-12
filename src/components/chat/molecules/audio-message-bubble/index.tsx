import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, TouchableOpacity, Text, Animated, ActivityIndicator, Image, StyleSheet } from 'react-native';
import { useDoubleTapToReact } from 'hooks/useDoubleTapToReact';
import TextPrimary from 'components/typography/text-primary';
import TextSecondary from 'components/typography/text-secondary';
import { StatusIcon } from 'components/chat/atoms/status-icon';
import RadioButtonIcon from 'assets/svgs/radio-button.svg';
import RadioButtonSelectedIcon from 'assets/svgs/radio-button-selected.svg';
import PlayIcon from 'assets/svgs/voice-play-icon.svg';
import PauseIcon from 'assets/svgs/pause.svg';
import { Avatar } from 'components/chat/atoms/avatar';
import { COLORS } from 'lib/colors';
import { Waveform, type IWaveformRef, PlayerState } from '@simform_solutions/react-native-audio-waveform';
import { ReactionGroup } from 'components/chat/molecules/media-message-bubble/components/ReactionGroup';
import type { Reaction } from 'components/chat/molecules/media-message-bubble/types';
import SentArrow from 'assets/images/sent-arrow.png';
import ReceivedArrow from 'assets/images/receive-arrow.png';

interface AudioMessageBubbleProps {
  audioUrl?: string;
  duration?: number; // in seconds
  timestamp: string;
  isSent: boolean;
  isRead?: boolean;
  isEdited?: boolean;
  status?: 'PENDING' | 'SENT' | 'DELIVERED' | 'READ';
  uploadProgress?: number;
  onPress?: (event: any) => void;
  onLongPress?: (event: any) => void;
  onAudioPress?: () => void;
  isSelectionMode?: boolean;
  isSelected?: boolean;
  onSelectPress?: () => void;
  isHighlighted?: boolean;
  isGroupChat?: boolean;
  senderAvatar?: string;
  senderName?: string;
  senderId?: string;
  onAvatarPress?: (senderId: string) => void;
  reactions?: Reaction[];
  reactionsEnabled?: boolean;
  isPlaying?: boolean;
  messageId?: string;
  onWaveformRef?: (ref: IWaveformRef | null) => void;
  onPlayerStateChange?: (state: PlayerState) => void;
  /** Called when user double-taps (to add heart reaction). */
  onDoubleTap?: () => void;
  /** When true, long-press overlay is shown (hides arrow for cleaner look). */
  longPressOverlayVisible?: boolean;
}

/**
 * Format duration in seconds to mm:ss format
 */
function formatDuration(seconds?: number): string {
  if (!seconds) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function AudioMessageBubble({
  audioUrl,
  duration,
  timestamp,
  isSent,
  isRead = false,
  isEdited = false,
  status,
  uploadProgress,
  onPress,
  onLongPress,
  onAudioPress,
  isSelectionMode = false,
  isSelected = false,
  onSelectPress,
  isHighlighted = false,
  isGroupChat = false,
  senderAvatar,
  senderName,
  senderId,
  onAvatarPress,
  reactions = [],
  reactionsEnabled = true,
  isPlaying = false,
  messageId,
  onWaveformRef,
  onPlayerStateChange,
  onDoubleTap,
  longPressOverlayVisible = false,
}: AudioMessageBubbleProps) {
  const highlightAnim = useRef(new Animated.Value(0)).current;
  const { onPress: wrappedOnPress, onLongPress: wrappedOnLongPress } = useDoubleTapToReact(
    onPress,
    onLongPress,
    onDoubleTap ?? undefined
  );
  const waveformRef = useRef<IWaveformRef | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [totalDuration, setTotalDuration] = useState(duration || 0);
  const isActiveRef = useRef(false);

  useEffect(() => {
    isActiveRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    if (duration != null && duration > 0) {
      setTotalDuration(duration);
    }
  }, [duration]);

  const handlePlayerStateChange = useCallback(
    (state: PlayerState) => {
      if (state === PlayerState.stopped && isActiveRef.current) {
        setCurrentTime(0);
      }
      onPlayerStateChange?.(state);
    },
    [onPlayerStateChange]
  );

  const displayTime = totalDuration > 0 && isPlaying ? `${formatDuration(currentTime)}` : formatDuration(currentTime || totalDuration);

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
          duration: 300,
          delay: 1400,
          useNativeDriver: true,
        })
      ]).start();
    }
  }, [isHighlighted]);

  useEffect(() => {
    if (waveformRef.current && onWaveformRef) {
      onWaveformRef(waveformRef.current);
    }
  }, [waveformRef.current, onWaveformRef]);

  const handleAudioPress = () => {
    onAudioPress?.();
  };

  const renderStatusIndicator = () => {
    if (!isSent) return null;
    if (status === 'PENDING') {
      const progressValue = typeof uploadProgress === 'number' ? Math.max(0, Math.min(1, uploadProgress)) : undefined;
      if (progressValue !== undefined && progressValue >= 1) {
        return <StatusIcon status="SENT" />;
      }
    }

    return <StatusIcon status={status || 'SENT'} />;
  };

  const renderPlayPauseIcon = () => {
    if (status === 'PENDING' && uploadProgress !== undefined && uploadProgress < 1) {
      return <ActivityIndicator size="small" color={COLORS.white} />;
    }

    if (isPlaying) {
      return <PauseIcon width={14} height={14} color={COLORS.white} />;
    }
    return <PlayIcon width={14} height={14} color={COLORS.white} />;
  };

  return (
    <View
      className={`flex-row my-1 px-4 items-end ${isSent ? 'justify-end' : 'justify-start'}`}
    >
      {isHighlighted && (
        <Animated.View
          className="absolute inset-0 rounded-2xl -z-10"
          style={[
            { backgroundColor: COLORS.primary },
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
          className="mr-3"
          activeOpacity={0.7}
        >
          {isSelected ? (
            <RadioButtonSelectedIcon width={24} height={24} />
          ) : (
            <RadioButtonIcon width={24} height={24} />
          )}
        </TouchableOpacity>
      )}

      {isGroupChat && !isSent && (
        <View className="mr-2 mb-1">
          {onAvatarPress && senderId ? (
            <TouchableOpacity onPress={() => onAvatarPress(senderId)} activeOpacity={0.7}>
              <Avatar uri={senderAvatar} size={32} name={senderName} />
            </TouchableOpacity>
          ) : (
            <Avatar uri={senderAvatar} size={32} name={senderName} />
          )}
        </View>
      )}

      <View className="max-w-[85%] relative" style={{ minWidth: 290 }}>
        <TouchableOpacity
          onPress={isSelectionMode && onSelectPress ? onSelectPress : wrappedOnPress}
          onLongPress={isSelectionMode ? undefined : wrappedOnLongPress}
          activeOpacity={0.9}
          className={`rounded-[20px] px-3.5 py-3 relative ${isSent ? 'bg-[#27283F]' : 'bg-[#151623]'}`}
          style={isSent ? { borderBottomRightRadius: 4 } : { borderBottomLeftRadius: 4 }}
        >
          {isSent && !longPressOverlayVisible && (
            <Image source={SentArrow} style={arrowStyles.sentArrow} />
          )}
          {!isSent && !isGroupChat && !isSelectionMode && !longPressOverlayVisible && (
            <Image source={ReceivedArrow} style={arrowStyles.receivedArrow} />
          )}
          {isGroupChat && !isSent && senderName && (
            <TextPrimary className='text-xs font-inter font-semibold text-white mb-1' style={arrowStyles.senderName}>
              {senderName}
            </TextPrimary>
          )}

          <View className="flex-row items-center gap-3">
            <TouchableOpacity
              onPress={handleAudioPress}
              className="w-8 h-8 rounded-full bg-white/10 justify-center items-center"
              activeOpacity={0.7}
              disabled={status === 'PENDING' && uploadProgress !== undefined && uploadProgress < 1}
            >
              {renderPlayPauseIcon()}
            </TouchableOpacity>
            <View className='flex-1'>
              <View className="flex-1 h-8 justify-center">
                {audioUrl && (audioUrl.startsWith('file://') || audioUrl.startsWith('/')) ? (
                  <Waveform
                    key={`waveform-${messageId}-${audioUrl}`}
                    ref={waveformRef}
                    mode="static"
                    path={audioUrl}
                    candleSpace={2}
                    candleWidth={3}
                    candleHeightScale={12}
                    scrubColor="rgba(255,255,255,0.9)"
                    waveColor="#FFFFFF1A"
                    containerStyle={{ height: 32 }}
                    onPlayerStateChange={handlePlayerStateChange}
                    onCurrentProgressChange={(progress, currentDuration) => {
                      if (currentDuration && currentDuration > 0) {
                        const currentSeconds = Math.floor(currentDuration / 1000);
                        setCurrentTime(currentSeconds);
                      } else if (totalDuration && totalDuration > 0 && progress > 0) {
                        const calculatedTime = Math.floor((progress / 100) * totalDuration);
                        setCurrentTime(calculatedTime);
                      }
                    }}
                  />
                ) : (
                  <View className="flex-row items-center justify-between h-8">
                    {[...Array(50)].map((_, i) => {
                      const heights = [10, 6, 14, 8, 12, 6, 16, 10, 8, 14, 12, 8, 10, 6, 14, 8, 12, 16, 10, 6, 14, 12, 8, 10, 6, 14, 8, 12, 10, 6, 16, 10, 8, 14, 12, 6, 10, 6, 14, 8, 12, 10, 14, 8, 16, 10, 6, 12, 8, 10];
                      return (
                        <View
                          key={i}
                          className="w-[2.5px] rounded-[1.5px]"
                          style={{
                            height: heights[i],
                            backgroundColor: isPlaying ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.4)',
                          }}
                        />
                      );
                    })}
                  </View>
                )}
              </View>
              <Text className="text-[13px] font-normal text-white/60 min-w-[52px]">
                {displayTime}
              </Text>
            </View>

          </View>

          {reactionsEnabled && reactions.length > 0 && (
            <View className="flex-row flex-wrap gap-1 mt-1.5 px-2 pb-2 absolute -bottom-4 left-1 right-0 z-10">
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

          <View className="flex-row items-center self-end mt-1 gap-1.5">
            <TextSecondary className="text-xs text-white/60">
              {timestamp}
            </TextSecondary>
            {renderStatusIndicator()}
          </View>
        </TouchableOpacity>
      </View>

      {isSelectionMode && isSent && (
        <TouchableOpacity
          onPress={onSelectPress}
          className="ml-3"
          activeOpacity={0.7}
        >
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

const arrowStyles = StyleSheet.create({
  sentArrow: {
    position: 'absolute',
    bottom: -2,
    right: -6,
    width: 15,
    height: 10,
  },
  receivedArrow: {
    position: 'absolute',
    bottom: -2,
    left: -6,
    width: 15,
    height: 10,
  },
  senderName: {
    opacity: 0.9,
  },
});
