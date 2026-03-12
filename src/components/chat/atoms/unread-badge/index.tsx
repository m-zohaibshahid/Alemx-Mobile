import React from 'react';
import { View, Text } from 'react-native';

interface UnreadBadgeProps {
  count: number;
  className?: string;
  isPriority?: boolean;
}

export function UnreadBadge({ count, className = '', isPriority = false }: UnreadBadgeProps) {
  if (count === 0) return null;

  const displayCount = count > 99 ? '99+' : count.toString();
  
  // Large counts (>= 10) use dark grey elongated oval style
  // Small counts use red circular badge style
  const isLargeCount = count >= 10;
  
  if (isLargeCount) {
    return (
      <View
        className={`bg-gray-30 rounded-full px-2.5 py-1 justify-center items-center ${className}`}>
        <Text className='text-white text-xs font-inter font-semibold'>
          {displayCount}
        </Text>
      </View>
    );
  }

  return (
    <View
      className={`bg-${isPriority ? 'green' : 'red'} rounded-full min-w-[20px] h-5 px-1.5 justify-center items-center ${className}`}>
      <Text className='text-white text-xs font-inter font-semibold'>
        {displayCount}
      </Text>
    </View>
  );
}

