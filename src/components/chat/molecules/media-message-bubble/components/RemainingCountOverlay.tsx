import React from 'react';
import { View, Text } from 'react-native';
import { styles } from '../styles';

interface RemainingCountOverlayProps {
  count: number;
}

export function RemainingCountOverlay({ count }: RemainingCountOverlayProps) {
  if (count <= 0) return null;
  return (
    <View style={styles.remainingCountOverlay}>
      <Text style={styles.remainingCountText}>+{count}</Text>
    </View>
  );
}
