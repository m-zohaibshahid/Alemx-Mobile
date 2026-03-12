import React, { useRef } from 'react';
import { View, TouchableOpacity, StyleSheet, Text, Image, Vibration, Platform } from 'react-native';
import { RadioButton } from 'components/chat/atoms/radio-button';
import TextPrimary from 'components/typography/text-primary';
import TextSecondary from 'components/typography/text-secondary';
import { COLORS } from 'lib/colors';

interface FileResult {
  id: string;
  name: string;
  type: string; // MP4, BLEND, IMG, PDF, DOCX, XLS, etc.
  size: string; // 4.2 MB, 7.8 MB, etc.
  sender?: string;
  timestamp: string;
  icon?: string; // URL for thumbnail image
  iconType?: 'video' | 'document' | 'image' | 'spreadsheet'; // For colored icons
}

interface FileSearchItemProps {
  file: FileResult;
  onPress?: () => void;
  onLongPress?: (position: { x: number; y: number; width: number }) => void;
  showRadioButton?: boolean;
  isSelected?: boolean;
}

// Helper to get icon color based on file type
const getIconColor = (type: string): string => {
  const upperType = type.toUpperCase();
  if (upperType === 'MP4' || upperType === 'MOV' || upperType === 'AVI') {
    return '#4C78F6'; // Blue for video
  }
  if (upperType === 'PDF' || upperType === 'DOCX' || upperType === 'DOC') {
    return '#01C087'; // Green for documents
  }
  if (upperType === 'XLS' || upperType === 'XLSX' || upperType === 'CSV') {
    return '#01C087'; // Green for spreadsheets
  }
  if (upperType === 'BLEND') {
    return '#E63855'; // Pink for 3D files
  }
  return '#67686E'; // Gray default
};

// Render file icon
const renderFileIcon = (file: FileResult) => {
  // If there's a thumbnail image, show it
  if (file.icon && file.iconType === 'image') {
    return (
      <View style={styles.iconContainer}>
        <Image
          source={{ uri: file.icon }}
          style={styles.thumbnail}
          resizeMode='cover'
        />
      </View>
    );
  }

  // Otherwise show colored icon based on type
  const iconColor = getIconColor(file.type);
  const upperType = file.type.toUpperCase();
  
  if (upperType === 'MP4' || upperType === 'MOV' || upperType === 'AVI') {
    // Video icon - blue play button in circle
    return (
      <View style={[styles.iconContainer, { backgroundColor: iconColor, borderRadius: 20 }]}>
        <View style={styles.playButton}>
          <View style={styles.playTriangle} />
        </View>
      </View>
    );
  }

  // Document icon - colored rectangle with fold
  return (
    <View style={[styles.iconContainer, { backgroundColor: iconColor }]}>
      <View style={styles.documentIcon}>
        <View style={styles.documentFold} />
      </View>
    </View>
  );
};

export function FileSearchItem({ file, onPress, onLongPress, showRadioButton = false, isSelected = false }: FileSearchItemProps) {
  const itemRef = useRef<View>(null);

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
          
          {/* File Icon */}
          <View className='mr-3'>
            {renderFileIcon(file)}
          </View>

          {/* Content */}
          <View className='flex-1'>
            <TextPrimary
              className='text-base font-inter font-semibold text-white mb-1'
              numberOfLines={1}>
              {file.name}
            </TextPrimary>
            <View className='flex-row items-center'>
              <TextSecondary className='text-sm font-inter font-regular text-txt-dm-secondary'>
                {file.type}
              </TextSecondary>
              <Text className='text-sm font-inter font-regular text-txt-dm-secondary mx-1'>
                •
              </Text>
              <TextSecondary className='text-sm font-inter font-regular text-txt-dm-secondary'>
                {file.size}
              </TextSecondary>
              {file.sender && (
                <>
                  <Text className='text-sm font-inter font-regular text-txt-dm-secondary mx-1'>
                    •
                  </Text>
                  <TextSecondary className='text-sm font-inter font-regular text-txt-dm-secondary'>
                    {file.sender}
                  </TextSecondary>
                </>
              )}
            </View>
          </View>

          {/* Timestamp */}
          <View className='ml-2'>
            <TextSecondary className='text-xs font-inter font-regular text-txt-dm-secondary'>
              {file.timestamp}
            </TextSecondary>
          </View>
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.brdrPrimaryDm,
    backgroundColor: COLORS.black90,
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
  thumbnail: {
    width: 40,
    height: 40
  },
  playButton: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    justifyContent: 'center',
    alignItems: 'center'
  },
  playTriangle: {
    width: 0,
    height: 0,
    borderLeftWidth: 5,
    borderTopWidth: 4,
    borderBottomWidth: 4,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    borderLeftColor: '#4C78F6',
    marginLeft: 1.5
  },
  documentIcon: {
    width: 24,
    height: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 2,
    position: 'relative'
  },
  documentFold: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 0,
    height: 0,
    borderTopWidth: 8,
    borderRightWidth: 8,
    borderTopColor: 'rgba(0, 0, 0, 0.2)',
    borderRightColor: 'transparent',
    borderTopRightRadius: 2
  }
});

