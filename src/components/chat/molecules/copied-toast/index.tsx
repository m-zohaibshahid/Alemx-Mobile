import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { BlurView } from '@react-native-community/blur';
import TickIcon from 'assets/svgs/tick-icon.svg';
import { COLORS } from 'lib/colors';
import TextPrimary from 'components/typography/text-primary';

interface CopiedToastProps {
  visible: boolean;
  onDismiss?: () => void;
  text?: string;
  bgColor?: string;
  blur?: boolean;
  width?: number | string;
  height?: number | string;
  borderColor?: string;
}

export function CopiedToast({
  visible,
  text = 'Copied!',
  bgColor = COLORS.black20,
  blur = true,
  width = 140,
  height = 140,
  borderColor = COLORS.black50,
}: CopiedToastProps) {
  if (!visible) return null;

  const contentStyle: ViewStyle = {
    width,
    height,
    backgroundColor: bgColor,
    borderColor: borderColor,
  };

  return (
    <View style={styles.container}>
      {/* BlurView is behind the toast */}
      {blur && (
        <BlurView
          style={StyleSheet.absoluteFill}
          blurType="dark"
          blurAmount={20}
          reducedTransparencyFallbackColor={bgColor}
        />
      )}

      {/* Toast content */}
      <View style={[styles.content, contentStyle]}>
        <TickIcon width={32} height={32} />
        <TextPrimary style={[styles.title]}>{text}</TextPrimary>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
  },
  content: {
    padding: 24,
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
    borderRadius: 28,
    borderWidth: 0.5,
  },
  title: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 17,
    color: COLORS.white,
    textAlign: 'center',
  },
});
