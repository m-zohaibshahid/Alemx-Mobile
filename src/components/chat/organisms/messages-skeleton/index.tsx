import React from 'react';
import { View, StyleSheet } from 'react-native';
import { COLORS } from 'lib/colors';

interface MessagesSkeletonProps {
  count?: number;
}

export function MessagesSkeleton({ count = 5 }: MessagesSkeletonProps) {
  // Reverse the array so items appear from bottom to top
  const items = Array.from({ length: count }).reverse();
  
  return (
    <View style={styles.container}>
      {items.map((_, index) => {
        // Use original index for alternating pattern
        const originalIndex = count - 1 - index;
        const isSent = originalIndex % 2 === 1;
        const widths = ['55%', '65%', '45%', '70%', '50%'];
        const messageWidth = widths[originalIndex % widths.length];
        
        return (
          <View
            key={originalIndex}
            style={[
              styles.messageContainer,
              isSent ? styles.sentContainer : styles.receivedContainer
            ]}>
            {!isSent && <View style={styles.avatar} />}
            
            <View
              style={[
                styles.bubble,
                isSent ? styles.sentBubble : styles.receivedBubble,
                { maxWidth: messageWidth }
              ]}>
              <View style={styles.textLine} />
              {originalIndex % 3 === 0 && <View style={[styles.textLine, styles.textLineShort]} />}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 8,
    justifyContent: 'flex-end'
  },
  messageContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: 8,
    width: '100%'
  },
  sentContainer: {
    justifyContent: 'flex-end'
  },
  receivedContainer: {
    justifyContent: 'flex-start'
  },
  avatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.gray30,
    marginRight: 6
  },
  bubble: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 16,
    minWidth: 50
  },
  sentBubble: {
    backgroundColor: COLORS.gray30,
    borderBottomRightRadius: 4
  },
  receivedBubble: {
    backgroundColor: COLORS.gray30,
    borderBottomLeftRadius: 4
  },
  textLine: {
    height: 8,
    backgroundColor: COLORS.gray30,
    borderRadius: 3,
    marginBottom: 4,
    opacity: 0.6,
    width: '100%'
  },
  textLineShort: {
    width: '70%'
  }
});

