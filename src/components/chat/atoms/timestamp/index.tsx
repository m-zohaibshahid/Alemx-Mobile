import React from 'react';
import { Text } from 'react-native';

interface TimestampProps {
  timestamp: string;
  className?: string;
}

export function Timestamp({ timestamp, className = '' }: TimestampProps) {
  return (
    <Text
      className={`text-txt-dm-secondary text-xs font-inter font-medium ${className}`}>
      {timestamp}
    </Text>
  );
}

