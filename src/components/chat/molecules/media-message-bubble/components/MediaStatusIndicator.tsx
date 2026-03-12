import React from 'react';
import { View } from 'react-native';
import { StatusIcon } from 'components/chat/atoms/status-icon';
import { CircularProgress } from 'components/chat/atoms/circular-progress';
import { COLORS } from 'lib/colors';
import { styles } from '../styles';

const UPLOAD_PRIMARY = COLORS.primary;

interface MediaStatusIndicatorProps {
  isSent: boolean;
  isRead?: boolean;
  status?: 'PENDING' | 'SENT' | 'DELIVERED' | 'READ';
  uploadProgress?: number;
}

export function MediaStatusIndicator({
  isSent,
  isRead = false,
  status,
  uploadProgress,
}: MediaStatusIndicatorProps) {
  if (!isSent) return null;
  if (status === 'PENDING') {
    const progressValue =
      typeof uploadProgress === 'number' ? Math.max(0, Math.min(1, uploadProgress)) : undefined;
    if (progressValue !== undefined && progressValue >= 1) {
      return <StatusIcon status="SENT" />;
    }
    const isIndeterminate = progressValue === undefined || progressValue === 0;
    return (
      <View style={styles.uploadIndicator} pointerEvents="none">
        <CircularProgress
          progress={progressValue !== undefined ? progressValue * 100 : 0}
          size={20}
          strokeWidth={2}
          progressColor={UPLOAD_PRIMARY}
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
      <StatusIcon
        status={isRead ? 'read' : status === 'DELIVERED' ? 'delivered' : 'sent'}
      />
    </View>
  );
}
