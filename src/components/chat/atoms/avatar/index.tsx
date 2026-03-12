import React, { useState } from 'react';
import { View, Image, Text, StyleSheet } from 'react-native';
import PersonIcon from 'assets/svgs/person.svg';
import UserGroupIcon from 'assets/svgs/user-group-icon.svg';

interface AvatarProps {
  uri?: string | null;
  size?: number;
  className?: string;
  name?: string;
  isGroup?: boolean;
  Url?: string | null;
}

export const getAvatarColor = (name: string): string => {
  const colors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8',
    '#F7DC6F', '#BB8FCE', '#85C1E2', '#F8B739', '#52B788'
  ];
  const initial = name.trim()[0]?.toUpperCase() || 'A';
  const charCode = initial.charCodeAt(0);
  return colors[charCode % colors.length];
};


export function Avatar({ uri, size = 56, className = '', name, isGroup = false, Url }: AvatarProps) {
  const [imageError, setImageError] = useState(false);

  const isPlaceholderUrl = (url: string | null | undefined): boolean => {
    if (!url) return true;
    return url?.includes('example.com/avatar');
  };

  const showPlaceholder = !uri || imageError || isPlaceholderUrl(uri);

  const initial = name ? name[0]?.toUpperCase() : '';
  const avatarBgColor = name ? getAvatarColor(name) : '#666';

  const imageSource = uri && typeof uri === 'string' ? { uri } : undefined;
  const imageSourceUrl = Url && typeof Url === 'string' ?  {uri:Url} : typeof Url === 'object' ? {uri:Url?.uri} : undefined


  return (
    <View
      className={`rounded-full overflow-hidden items-center justify-center ${className}`}
      style={{
        width: size,
        height: size,
        backgroundColor: showPlaceholder && name ? avatarBgColor : '#374151'
      }}>
      {imageSourceUrl ? (
        <Image
          source={imageSourceUrl}
          className='w-full h-full'
          resizeMode='cover'
          onError={() => setImageError(true)}
        />
      ) : (
        !showPlaceholder && imageSource ? (
          <Image
            source={imageSource}
            className='w-full h-full'
            resizeMode='cover'
            onError={() => setImageError(true)}
          />
        ) : name ? (
          <Text style={[styles.initialText, { fontSize: size * 0.4 }]}>
            {initial}
          </Text>
        ) : isGroup ? (
          <UserGroupIcon width={size * 0.6} height={size * 0.6} />
        ) : (
          <PersonIcon width={size * 0.6} height={size * 0.6} />
        )
      )}

    </View>
  );
}

const styles = StyleSheet.create({
  initialText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
});

