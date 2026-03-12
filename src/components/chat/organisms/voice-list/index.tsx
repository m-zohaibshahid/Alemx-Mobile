import React from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  Image,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { COLORS } from 'lib/colors';
import { formatProfileContentTimestamp } from 'lib/utils/date';
import TextPrimary from 'components/typography/text-primary';
import TextSecondary from 'components/typography/text-secondary';
import { Avatar } from 'components/chat/atoms/avatar';
import PlayVoiceIcon from 'assets/svgs/search-feed/reels-play.svg';

interface VoiceListProps {
  voiceMessages: any[];
  currentUserId?: string | null;
  loading?: boolean;
}

export function VoiceList({ voiceMessages, currentUserId, loading }: VoiceListProps) {
  const formatDuration = (durationSeconds?: number): string => {
    if (!durationSeconds) return '0:00';
    const minutes = Math.floor(durationSeconds / 60);
    const seconds = Math.floor(durationSeconds % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const getSenderName = (message: any): string => {
    if (message.senderId === currentUserId) {
      return 'You';
    }
    return message.senderName || 'Unknown';
  };

  const getDuration = (message: any): number | undefined => {
    if (message.metadata?.duration) {
      return message.metadata.duration;
    }
    if (message.mediaItems && message.mediaItems.length > 0) {
      return message.mediaItems[0].duration;
    }
    return undefined;
  };

  const getAvatarUrl = (message: any): string | undefined => {
    if (message.senderAvatar) {
      let avatarUrl = message.senderAvatar;
      if (avatarUrl && !avatarUrl.startsWith('http') && !avatarUrl.startsWith('file://') && !avatarUrl.startsWith('content://')) {
        const cleanUrl = avatarUrl.startsWith('/') ? avatarUrl.substring(1) : avatarUrl;
        avatarUrl = `https://dpgpxxmt6druy.cloudfront.net/${cleanUrl}`;
      }
      return avatarUrl;
    }
    return undefined;
  };

  const handlePlayPress = (message: any) => {
  };


  if (loading) {
    return (
      <View style={{ marginTop: "30%", justifyContent: 'center', alignItems: 'center', }}>
        <ActivityIndicator size="small" color={COLORS.primary} />
        <TextSecondary style={{ fontSize: 14, color: '#FFFFFF66', textAlign: 'center', marginTop: 10 }}>
          Loading voice messages...
        </TextSecondary>
      </View>
    );
  }

  if (voiceMessages.length === 0) {
    return (
      <View style={{ marginTop: "30%", justifyContent: 'center', alignItems: 'center', }}>
        <TextSecondary className="text-txt-dm-secondary">
          No voice messages shared yet
        </TextSecondary>
      </View>
    );
  }



  return (
    <ScrollView style={styles.scrollView} >
      {voiceMessages.map((message, idx) => {
        const senderName = getSenderName(message);
        const duration = getDuration(message);
        const avatarUrl = getAvatarUrl(message);
        const formattedDuration = formatDuration(duration);
        const formattedTimestamp = formatProfileContentTimestamp(message.timestamp);

        return (
          <React.Fragment key={message.id}>
            <TouchableOpacity
              style={styles.voiceItem}
              activeOpacity={0.7}
              onPress={() => handlePlayPress(message)}
            >
              <View style={styles.leftSection}>
                <View style={{marginRight: 12, }}>
                  <Avatar uri={avatarUrl} size={40} />
                  <PlayVoiceIcon width={16} height={16} style={{ position: "absolute", left: "32%", top: 13 }} />
                </View>

                <View style={styles.contentContainer}>
                  <TextPrimary
                    numberOfLines={1}
                    className="text-white text-base font-semibold"
                    style={styles.senderName}
                  >
                    {senderName}
                  </TextPrimary>
                  <TextSecondary
                    className="text-txt-dm-secondary text-sm"
                    style={styles.durationText}
                  >
                    {formattedDuration}
                  </TextSecondary>
                </View>
              </View>

              <TextSecondary
                className="text-txt-dm-secondary text-xs"
                style={styles.timestampText}
              >
                {formattedTimestamp}
              </TextSecondary>
            </TouchableOpacity>
            {idx !== voiceMessages.length - 1 && (
              <View style={styles.separator} />
            )}
          </React.Fragment>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  emptyContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: "30%"
  },
  scrollView: {
    flex: 1,
  },
  voiceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    marginHorizontal: 16,
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  playIconWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
  },
  contentContainer: {
    flex: 1,
  },
  senderName: {
    marginBottom: 4,
    maxWidth: '80%',
  },
  durationText: {
    fontSize: 13,
  },
  timestampText: {
    fontSize: 12,
    minWidth: 50,
    textAlign: 'right',
  },
  separator: {
    height: 1,
    backgroundColor: COLORS.brdrPrimaryDm,
  },
});
