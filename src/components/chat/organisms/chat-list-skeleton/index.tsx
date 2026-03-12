import React from 'react';
import { View, StyleSheet } from 'react-native';
import { COLORS } from 'lib/colors';

interface ChatListSkeletonProps {
  count?: number;
}

export function ChatListSkeleton({ count = 5 }: ChatListSkeletonProps) {
  return (
    <>
      {Array.from({ length: count }).map((_, index) => (
        <View key={index} style={styles.container}>
          {/* Avatar skeleton */}
          <View style={styles.avatar} />
          
          <View style={styles.content}>
            {/* Name skeleton */}
            <View style={styles.name} />
            
            {/* Last message skeleton */}
            <View style={styles.message} />
          </View>
          
          {/* Timestamp skeleton */}
          <View style={styles.timestamp} />
        </View>
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.brdrPrimaryDm,
    backgroundColor: COLORS.primaryBg
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.gray30,
    marginRight: 12
  },
  content: {
    flex: 1,
    marginRight: 12
  },
  name: {
    width: '60%',
    height: 14,
    backgroundColor: COLORS.gray30,
    borderRadius: 4,
    marginBottom: 8
  },
  message: {
    width: '80%',
    height: 12,
    backgroundColor: COLORS.gray30,
    borderRadius: 4
  },
  timestamp: {
    width: 50,
    height: 12,
    backgroundColor: COLORS.gray30,
    borderRadius: 4
  }
});


