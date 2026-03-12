import React from 'react';
import Modal from 'react-native-modal';
import { ActivityIndicator, Platform, View, ActivityIndicatorProps, ViewStyle, StyleProp } from 'react-native';

import { COLORS } from 'lib/colors';
import { deviceHeight } from 'lib/utils/device-height';
import { IS_IOS } from 'lib/constants/platform';

interface LoadingModalProps {
  size?: 'small' | 'large' | number;
  color?: string;
  showBackdrop?: boolean;
  inline?: boolean;
  style?: StyleProp<ViewStyle>;
  marginRight?: number;
  marginLeft?: number;
  marginTop?: number;
  marginBottom?: number;
  margin?: number;
  className?: string;
}

function SmallLoadingModal({ 
  size, 
  color, 
  showBackdrop = true,
  inline = false,
  style,
  marginRight,
  marginLeft,
  marginTop,
  marginBottom,
  margin,
  className
}: LoadingModalProps = {}) {
  // Default values - maintain original behavior
  const defaultSize = IS_IOS ? 'large' : 60;
  const defaultColor = COLORS.primary;
  
  const indicatorSize = size !== undefined ? size : defaultSize;
  const indicatorColor = color !== undefined ? color : defaultColor;

  // Build style object from props
  const containerStyle: StyleProp<ViewStyle> = [
    style,
    margin !== undefined && { margin },
    marginRight !== undefined && { marginRight },
    marginLeft !== undefined && { marginLeft },
    marginTop !== undefined && { marginTop },
    marginBottom !== undefined && { marginBottom },
  ].filter(Boolean);

  // If inline mode, just return the ActivityIndicator with optional styling
  if (inline) {
    if (containerStyle.length > 0 || className) {
      return (
        <View style={containerStyle} className={className}>
          <ActivityIndicator
            color={indicatorColor}
            size={indicatorSize}
          />
        </View>
      );
    }
    return (
      <ActivityIndicator
        color={indicatorColor}
        size={indicatorSize}
      />
    );
  }

  return (
    <Modal
      isVisible
      statusBarTranslucent
      deviceHeight={deviceHeight}
      backdropColor={showBackdrop ? "#040404e1" : "transparent"}
      backdropTransitionOutTiming={0}>
      <View 
        className={className || "flex-1 justify-center items-center"}
        style={containerStyle}>
        <ActivityIndicator
          color={indicatorColor}
          size={indicatorSize}
        />
      </View>
    </Modal>
  );
}

export default SmallLoadingModal;
