import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Image, Text } from 'react-native';
import { getAvatarColor } from 'components/chat/atoms/avatar';

const Dot = ({ delay = 20 }: { delay?: number }) => {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 400,
          delay,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 400,
          useNativeDriver: true,
        }),
      ])
    );

    animation.start();
    return () => animation.stop();
  }, []);

  return <Animated.View style={[styles.dot, { opacity }]} />;
};

interface TypingIndicatorProps {
  userAvatar?: string;
  userName?: string;
  isGroupChat?: boolean;
} 

export const TypingIndicator = ({ userAvatar, userName, isGroupChat = false }: TypingIndicatorProps) => {
  const userInitial = userName ? userName[0]?.toUpperCase() : '?';
  const avatarBgColor = userName ? getAvatarColor(userName) : '#666';

  const isPlaceholderAvatar = (url: string | undefined): boolean => {
    if (!url) return true;
    return url.includes('example.com/avatar');
  };

  const shouldShowInitials = isPlaceholderAvatar(userAvatar);

  // For direct chats, don't show avatar/initials - only show typing dots
  const showAvatar = isGroupChat;

  return (
    <View style={styles.wrapper}>
      {showAvatar && (
        userAvatar && !shouldShowInitials ? (
          <Image 
            source={{ uri: userAvatar }} 
            style={styles.avatar}
          />
        ) : (
          <View style={[styles.avatarPlaceholder, { backgroundColor: avatarBgColor }]}>
            <Text style={styles.avatarText}>{userInitial}</Text>
          </View>
        )
      )}
      <View style={styles.container}>
        <Dot delay={0} />
        <Dot delay={150} />
        <Dot delay={300} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 4,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 14,
    marginRight: 8,
  },
  avatarPlaceholder: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    backgroundColor: '#151623',
    borderBottomLeftRadius: 4,
    justifyContent: 'center',
    height: 32,
    width: 50,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#999',
    marginHorizontal: 3,
  },
});
