import React, { forwardRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import CustomModal, { CustomModalRef } from '../custom-modal';
import { SafetyWarningIcon } from 'components/icons';

// ==================== TYPES ====================

export interface SafetyModalProps {
  title?: string;
  message: string;
  onContinue?: () => void;
  onCancel?: () => void;
  continueText?: string;
  cancelText?: string;
  iconSize?: number;
  showCancelButton?: boolean;
}

// ==================== COMPONENT ====================

/**
 * SafetyModal - A pre-built safety warning modal using CustomModal
 * 
 * Displays a warning triangle icon with customizable message and actions.
 * Built using the CustomModal compound pattern.
 * 
 * @example
 * ```tsx
 * const safetyModalRef = useRef<CustomModalRef>(null);
 * 
 * <SafetyModal
 *   ref={safetyModalRef}
 *   title="Safety Tip"
 *   message="Never send funds to users you don't trust."
 *   onContinue={() => {
 *     safetyModalRef.current?.dismiss();
 *     handleContinue();
 *   }}
 *   onCancel={() => safetyModalRef.current?.dismiss()}
 * />
 * 
 * // To show the modal
 * safetyModalRef.current?.present();
 * ```
 */
const SafetyModal = forwardRef<CustomModalRef, SafetyModalProps>(
  (
    {
      title = 'Safety Tip',
      message,
      onContinue,
      onCancel,
      continueText = 'Continue',
      cancelText = 'Cancel',
      iconSize = 45,
      showCancelButton = true,
    },
    ref
  ) => {
    const handleClose = () => {
      onCancel?.();
    };

    const handleContinue = () => {
      onContinue?.();
    };

    return (
      <CustomModal 
        ref={ref} 
        height={350}
        onClose={handleClose}
        backgroundColor="rgba(19, 20, 32, 1)"
      >
        <CustomModal.Header 
          showClose 
          onClose={handleClose}
          textStyle={styles.headerText}
        >
          {title}
        </CustomModal.Header>

        <CustomModal.Body centered>
          {/* Warning Icon */}
          <View style={styles.iconContainer}>
            <SafetyWarningIcon 
              width={iconSize}
              height={Math.round(iconSize * 0.91)} // Maintain aspect ratio
              triangleColor="#FFFFFF"
              triangleOpacity={0.4}
              exclamationColor="#FFFFFF"
            />
          </View>

          {/* Message */}
          <Text style={styles.message}>
            {message}
          </Text>
        </CustomModal.Body>

        <CustomModal.Footer direction="column">
          {/* Continue Button */}
          <TouchableOpacity
            onPress={handleContinue}
            style={styles.continueButton}
            activeOpacity={0.8}
          >
            <Text style={styles.continueButtonText}>{continueText}</Text>
          </TouchableOpacity>

          {/* Cancel Button */}
          {showCancelButton && (
            <TouchableOpacity
              onPress={handleClose}
              style={styles.cancelButton}
              activeOpacity={0.7}
            >
              <Text style={styles.cancelButtonText}>{cancelText}</Text>
            </TouchableOpacity>
          )}
        </CustomModal.Footer>
      </CustomModal>
    );
  }
);

// ==================== STYLES ====================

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
  },
  cancelButtonText: {
    fontSize: 15,
    color: '#FFFFFF',
  },
});

SafetyModal.displayName = 'SafetyModal';

export default SafetyModal;

