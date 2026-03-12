import React from 'react';
import { View } from 'react-native';
import PlayIcon from 'assets/svgs/voice-play-icon.svg';
// import VolumeMutedIcon from 'assets/svgs/volume-muted.svg';
import { styles } from '../styles';
import TextSecondary from 'components/typography/text-secondary';

type PlayOverlaySize = 'large' | 'medium' | 'small';

const overlayStyleMap: Record<PlayOverlaySize, object> = {
  large: styles.playButtonOverlay,
  medium: { position: 'absolute' as const, top: '50%', left: '50%', transform: [{ translateX: -16 }, { translateY: -16 }] },
  small: styles.playButtonOverlaySmall,
};

const iconSizeMap: Record<PlayOverlaySize, number> = {
  large: 48,
  medium: 32,
  small: 24,
};

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

interface VideoPlayOverlayProps {
  size?: PlayOverlaySize;
  /** Duration in seconds from message attachment (e.g. from message API) */
  duration?: number;
}

export function VideoPlayOverlay({ size = 'large', duration }: VideoPlayOverlayProps) {
  const overlayStyle = overlayStyleMap[size];
  const iconSize = iconSizeMap[size];
  const durationLabel = duration != null ? formatDuration(duration) : '0:00';

  return (
    <View
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        pointerEvents: 'box-none',
      }}
    >
      {/* Top-left pill: duration + mute icon (mute icon commented for now) */}
      <View style={styles.durationPill}>
        <TextSecondary style={styles.durationText}>{durationLabel}</TextSecondary>
        {/* <VolumeMutedIcon width={16} height={16} color="#FFFFFF" /> */}
      </View>
      {/* Center play button */}
      <View style={overlayStyle}>
        <PlayIcon width={iconSize} height={iconSize} color="#FFFFFF" />
      </View>
    </View>
  );
}
