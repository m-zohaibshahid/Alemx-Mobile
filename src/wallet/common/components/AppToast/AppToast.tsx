import React, { FC } from 'react';
import { WithElementChildren } from '@app/wallet/common/types';
import { AppIcon, AppView, AppText, AppTouchable } from '@app/wallet/common/components';

import { AppToastContext } from './context';
import { useAppToastProvider } from './useAppToastProvider';
import { BlurView } from '@react-native-community/blur';
import { Platform, StyleSheet } from 'react-native';

export const AppToastProvider: FC<WithElementChildren> = ({ children }) => {
  const { value, toast, top, toastProps, theme } = useAppToastProvider();

  // Always center the toast on screen
  const verticalProps = { 
    top: 0 as const, 
    bottom: 0 as const, 
    justifyContent: 'center' as const,
    alignItems: 'center' as const
  };

  // Parse message for two-line support (format: "Title\nSubtitle" or "Title|Subtitle")
  // Be defensive: message might not always be a string
  const parseMessage = (message: unknown) => {
    const raw =
      typeof message === 'string'
        ? message
        : message != null
          ? String(message)
          : '';

    const parts = raw.split(/\n|\|/);

    return {
      title: parts[0] || raw,
      subtitle: parts[1] || undefined
    };
  };

  return (
    <AppToastContext.Provider value={value}>
      {children}
      {toast && toastProps && (
        <AppTouchable
          onPress={value.hideAll}
          position="absolute"
          left={0}
          right={0}
          pointerEvents="box-none"
          {...verticalProps}
        >
          {(() => {
            const { title, subtitle } = parseMessage(toast.message);
            const content = (
              <AppView
                alignItems="center"
                justifyContent="center"
                padding={16}
                width="100%"
                height="100%"
              >
                {/* Checkmark icon at top center */}
                <AppView
                  width={48}
                  height={48}
                  borderRadius={24}
                  alignItems="center"
                  justifyContent="center"
                  marginBottom={16}
                >
                  {toast.type === 'error' ? (
                    <AppIcon name="Warning" color="white" height={24} width={24} />
                  ) : (
                    <AppIcon name="Check" color="white" height={24} width={24} />
                  )}
                </AppView>
                
                {/* Two-line text */}
                <AppView alignItems="center">
                  <AppText 
                    textStyle="medium_16_24" 
                    color="white"
                    textAlign="center"
                  >
                    {title}
                  </AppText>
                  {subtitle && (
                    <AppText 
                      textStyle="regular_14_20" 
                      color="white"
                      textAlign="center"
                      marginTop={4}
                    >
                      {subtitle}
                    </AppText>
                  )}
                </AppView>
              </AppView>
            );

            // Frosted glass container with transparent background
            if (Platform.OS === 'ios') {
              return (
                <AppView style={styles.toastContainer}>
                  <BlurView
                    style={styles.blurContainer}
                    blurType="light"
                    blurAmount={40}
                    reducedTransparencyFallbackColor="#a5a0a0"
                  >
                    {content}
                  </BlurView>
                </AppView>
              );
            } else {
              return (
                <AppView 
                  style={[styles.toastContainer, styles.androidBlurContainer]}
                >
                  {content}
                </AppView>
              );
            }
          })()}
        </AppTouchable>
      )}
    </AppToastContext.Provider>
  );
};

const styles = StyleSheet.create({
  toastContainer: {
    width: 140,
    height: 140,
    borderRadius: 20, // spacing/7 ≈ 20px
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
    overflow: 'hidden',
  },
  blurContainer: {
    width: '100%',
    height: '100%',
  },
  androidBlurContainer: {
    backgroundColor: '#706b6c',
  },
});
