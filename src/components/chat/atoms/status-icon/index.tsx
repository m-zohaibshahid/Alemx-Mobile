import React from 'react';
import { View } from 'react-native';
import DoubleCheckReadIcon from 'assets/svgs/double-check-read.svg';
import DoubleCheckDeliveredIcon from 'assets/svgs/double-check-delivered.svg';
import SingleCheckIcon from 'assets/svgs/single-check.svg';
import ClockIcon from 'assets/svgs/clock.svg';

interface StatusIconProps {
  status?: 'pending' | 'delivered' | 'read' | 'sent' | 'PENDING' | 'SENT' | 'DELIVERED' | 'READ';
  className?: string;
}

export function StatusIcon({ status, className = '' }: StatusIconProps) {
  // Normalize status to lowercase for comparison
  const normalizedStatus = status?.toLowerCase();
  
  if (normalizedStatus === 'pending') {
    return (
      <View className={`${className}`}>
        <ClockIcon width={16} height={16} />
      </View>
    );
  }
  
  // Show pink/red double-checkmark for read status
  if (normalizedStatus === 'read') {
    return (
      <View className={`${className}`}>
        <DoubleCheckReadIcon width={16} height={16} />
      </View>
    );
  }
  
  // Show double-checkmark (white) for delivered status
  if (normalizedStatus === 'delivered') {
    return (
      <View className={`${className}`}>
        <DoubleCheckDeliveredIcon width={16} height={16} />
      </View>
    );
  }
  
  // Show single-checkmark for sent status
  if (normalizedStatus === 'sent') {
    return (
      <View className={`${className}`}>
        <SingleCheckIcon width={16} height={16} />
      </View>
    );
  }

  return null;
}

