import React from 'react';
import { View } from 'react-native';
import TextSecondary from 'components/typography/text-secondary';
import { CircularProgress } from 'components/chat/atoms/circular-progress';
import { styles } from '../styles';
import { MediaStatusIndicator } from './MediaStatusIndicator';

interface TimestampOverlayProps {
  timestamp: string;
  isEdited?: boolean;
  isSent: boolean;
  isRead?: boolean;
  status?: 'PENDING' | 'SENT' | 'DELIVERED' | 'READ';
  uploadProgress?: number;
  isdownaloading: boolean;
  /** Download progress 0-100 when isdownaloading; optional (defaults to 0). */
  downloadProgress?: number;
}

export function TimestampOverlay({
  timestamp,
  isEdited,
  isSent,
  isRead,
  status,
  uploadProgress,
  isdownaloading,
  downloadProgress = 0,
}: TimestampOverlayProps) {
  return (
    <View style={styles.timestampOverlay}>
      {isEdited && (
        <TextSecondary style={styles.editedText}>edited</TextSecondary>
      )}

      <TextSecondary style={styles.timestampText}>{timestamp}</TextSecondary>
      {isdownaloading && (
        <View style={{ marginLeft: 12 }} pointerEvents="none">
          <CircularProgress
            progress={downloadProgress}
            size={2204}
            strokeWidth={2}
            progressColor="#E63855"
            trackColor="rgba(255, 255, 255, 0.3)"
            showLabel
            labelColor="#FFFFFF"
          />
        </View>
      )}

      <MediaStatusIndicator
        isSent={isSent}
        isRead={isRead}
        status={status}
        uploadProgress={uploadProgress}
      />

    </View>
  );
}
