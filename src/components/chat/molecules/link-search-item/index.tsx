import React, { useState, useRef } from 'react';
import { View, TouchableOpacity, StyleSheet, Text, Image, Vibration, Platform } from 'react-native';
import { RadioButton } from 'components/chat/atoms/radio-button';
import TextPrimary from 'components/typography/text-primary';
import TextSecondary from 'components/typography/text-secondary';
import { COLORS } from 'lib/colors';

interface LinkResult {
  id: string;
  title: string;
  url: string;
  sender: string;
  timestamp: string;
  icon?: string;
}

interface LinkSearchItemProps {
  link: LinkResult;
  onPress?: () => void;
  onLongPress?: (position: { x: number; y: number; width: number }) => void;
  showRadioButton?: boolean;
  isSelected?: boolean;
}

export function LinkSearchItem({ link, onPress, onLongPress, showRadioButton = false, isSelected = false }: LinkSearchItemProps) {
  const [imageError, setImageError] = useState(false);
  const itemRef = useRef<View>(null);

  // Extract domain from URL for favicon
  const getFaviconUrl = (url: string) => {
    try {
      const fullUrl = url.startsWith('http') ? url : `https://${url}`;
      const domain = new URL(fullUrl).hostname;
      return `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;
    } catch {
      return null;
    }
  };

  const faviconUrl = link.icon || getFaviconUrl(link.url);

  const handleLongPress = () => {
    // Haptic feedback
    if (Platform.OS === 'ios') {
      Vibration.vibrate(10);
    } else {
      Vibration.vibrate(50);
    }

    if (onLongPress && itemRef.current) {
      itemRef.current.measure((x, y, width, height, pageX, pageY) => {
        onLongPress({ x: pageX, y: pageY, width });
      });
    }
  };

  return (
    <View ref={itemRef}>
      <TouchableOpacity
        onPress={onPress}
        onLongPress={handleLongPress}
        activeOpacity={0.7}
        style={styles.container}>
      <View className='flex-row items-start px-4 py-3'>
        {/* Radio Button - Show when in selection mode */}
        {showRadioButton && (
          <View className='mr-3'>
            <RadioButton
              checked={isSelected}
              onPress={onPress}
            />
          </View>
        )}
        
        {/* Website Icon/Favicon */}
        <View className='mr-3'>
          {faviconUrl && !imageError ? (
            <View style={styles.iconContainer}>
              <Image
                source={{ uri: faviconUrl }}
                style={styles.favicon}
                resizeMode='cover'
                onError={() => setImageError(true)}
              />
            </View>
          ) : (
            <View style={styles.iconContainer}>
              <View style={styles.iconPlaceholder} />
            </View>
          )}
        </View>

        {/* Content */}
        <View className='flex-1'>
          <TextPrimary
            className='text-base font-inter font-medium text-white mb-1'
            numberOfLines={2}>
            {link.title}
          </TextPrimary>
          <Text
            className='text-sm font-inter font-regular mb-2'
            numberOfLines={2}
            style={{ color: '#4C78F6' }}>
            {link.url}
          </Text>
          <View className='flex-row items-center justify-between'>
            <View className='flex-row items-center flex-1'>
              {link.sender && (
                <>
                  <TextSecondary className='text-xs font-inter font-regular mr-2'>
                    {link.sender}
                  </TextSecondary>
                </>
              )}
            </View>
            <TextSecondary className='text-xs font-inter font-regular'>
              {link.timestamp}
            </TextSecondary>
          </View>
        </View>
      </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.brdrPrimaryDm
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: COLORS.searchInputBg,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden'
  },
  favicon: {
    width: 40,
    height: 40
  },
  iconPlaceholder: {
    width: 24,
    height: 24,
    borderRadius: 4,
    backgroundColor: COLORS.txtDmSecondary
  }
});

