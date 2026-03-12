import React, { useRef, useEffect, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { SafetyWarningIcon } from 'components/icons';
import { COLORS } from 'lib/colors';
import { BottomSheetBackdropProps, BottomSheetModal, BottomSheetView } from '@gorhom/bottom-sheet';
import SheetBackrop from 'components/bottom-sheets/sheet-backdrop';
import CloseSvg from 'assets/svgs/close.svg';


export interface SafetyModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  message: string;
  onContinue?: () => void;
  continueText?: string;
  cancelText?: string;
  iconSize?: number;
  showCancelButton?: boolean;
  showContinueButton?: boolean;
  showSafetyIcon?: boolean;
  showComingSoonText?: boolean;
}

const SafetyModal: React.FC<SafetyModalProps> = ({
  isOpen,
  onClose,
  title = 'Safety Tip',
  message,
  onContinue,
  continueText = 'Continue',
  cancelText = 'Cancel',
  iconSize = 45,
  showCancelButton = true,
  showContinueButton = true,
  showSafetyIcon = true,
  showComingSoonText = false,
}) => {
  // Animation values for coming soon
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  const bottomSheetRef = useRef<BottomSheetModal>(null);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => <SheetBackrop {...props} />,
    []
  );

  useEffect(() => {
    if (isOpen) {
      bottomSheetRef.current?.present();
    } else {
      bottomSheetRef.current?.dismiss();
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && showComingSoonText) {
      // Reset animations
      fadeAnim.setValue(0);
      scaleAnim.setValue(0.8);

      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 20,
          friction: 7,
          useNativeDriver: true,
        }),
      ]).start();

      // Pulse animation
      const pulseAnimation = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.15,
            duration: 1200,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1200,
            useNativeDriver: true,
          }),
        ])
      );

      pulseAnimation.start();

      return () => {
        pulseAnimation.stop();
      };
    }
  }, [isOpen, showComingSoonText, fadeAnim, scaleAnim, pulseAnim]);

  const handleContinue = () => {
    // Close first, then open donate with a delay to avoid animation conflict
    onClose?.();
    setTimeout(() => {
      onContinue?.();
    }, 400);
  };

  return (
    <BottomSheetModal
      ref={bottomSheetRef}
      index={0}
      snapPoints={['50%']}
      enablePanDownToClose
      onDismiss={onClose}
      handleComponent={null}
      backgroundStyle={{ backgroundColor: '#131420' }}
      handleIndicatorStyle={{ backgroundColor: '#555' }}
      backdropComponent={renderBackdrop}
    >
      <BottomSheetView style={{ paddingTop: 19, paddingHorizontal: 16 }}>
        <View style={{ paddingTop: 6 }}>
          <>
            <View style={{ alignItems: 'center', marginBottom: 12 }}>
              <TouchableOpacity
                onPress={onClose}
                style={{ position: 'absolute', left: 0, top: -6, width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.1)' }}
              >
                <CloseSvg width={20} height={20} />
              </TouchableOpacity>
              <Text style={styles.headerText}>{title}</Text>
            </View>

            {/* Icon and message */}
            {/* Warning Icon */}
            {showSafetyIcon && (
              <View style={styles.iconContainer}
                className='mt-3 pt-5'>
                <SafetyWarningIcon
                  width={iconSize}
                  height={Math.round(iconSize * 0.91)}
                  triangleColor="#FFFFFF"
                  triangleOpacity={0.4}
                  exclamationColor="#FFFFFF"
                />
              </View>
            )}

            {/* Message */}
            <Text style={styles.message}
              className='text-wrap text-center px-15'>{message}</Text>

            <View style={{ gap: 12, marginTop: 12, marginBottom: 4 }}
              className='gap-3 pt-3 px-4'>
              {showContinueButton && (
                <TouchableOpacity onPress={handleContinue} style={styles.continueButton} activeOpacity={0.8}>
                  <Text style={styles.continueButtonText}>{continueText}</Text>
                </TouchableOpacity>
              )}
              {showCancelButton && (
                <TouchableOpacity onPress={onClose} style={styles.cancelButton} activeOpacity={0.7}>
                  <Text style={styles.cancelButtonText}>{cancelText}</Text>
                </TouchableOpacity>
              )}
            </View>
          </>
        </View>
      </BottomSheetView>
    </BottomSheetModal>
  );
};

const styles = StyleSheet.create({
  headerText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  iconContainer: {
    marginBottom: 24,
    alignItems: 'center',
  },
  message: {
    fontSize: 17,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 16,
  },
  continueButton: {
    backgroundColor: '#D6334E',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  continueButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  cancelButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 30,
  },
  cancelButtonText: {
    fontSize: 15,
    color: '#FFFFFF',
  },
  comingContainer: {
    marginTop: 20,
  },
  comingSoonWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 30,
  },
  comingSoonCloseButton: {
    position: 'absolute',
    right: 16,
    top: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  closeButtonText: {
    color: 'white',
    fontSize: 29,
  },
  comingSoonIconContainer: {
    marginBottom: 16,
  },
  comingSoonIconGradient: {
    width: 90,
    height: 90,
    borderRadius: 45,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  comingSoonIcon: {
    fontSize: 45,
  },
  comingSoonTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  comingSoonSubtitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.secondary,
    marginBottom: 12,
    letterSpacing: 1.5,
  },
  comingSoonDescription: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 20,
    paddingHorizontal: 10,
  },
  comingSoonFeatures: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 10,
  },
  comingSoonFeatureTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1F2230',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    gap: 5,
  },
  comingSoonFeatureIcon: {
    fontSize: 14,
  },
  comingSoonFeatureText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});

export default SafetyModal;

