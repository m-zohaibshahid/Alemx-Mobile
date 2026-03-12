import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';

// ==================== TYPES ====================

export interface CustomModalButtonProps {
  children: React.ReactNode;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  fullWidth?: boolean;
}

// ==================== COMPONENT ====================

/**
 * CustomModal.Button - Reusable button component for modals
 * 
 * Pre-styled button with multiple variants for use within modals
 */
const CustomModalButton: React.FC<CustomModalButtonProps> = ({
  children,
  onPress,
  variant = 'primary',
  disabled = false,
  style,
  textStyle,
  fullWidth = true,
}) => {
  const buttonStyles = [
    styles.button,
    fullWidth && styles.fullWidth,
    variant === 'primary' && styles.primaryButton,
    variant === 'secondary' && styles.secondaryButton,
    variant === 'danger' && styles.dangerButton,
    variant === 'ghost' && styles.ghostButton,
    disabled && styles.disabledButton,
    style,
  ];

  const textStyles = [
    styles.buttonText,
    variant === 'primary' && styles.primaryText,
    variant === 'secondary' && styles.secondaryText,
    variant === 'danger' && styles.dangerText,
    variant === 'ghost' && styles.ghostText,
    disabled && styles.disabledText,
    textStyle,
  ];

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      style={buttonStyles}
      activeOpacity={0.7}
    >
      {typeof children === 'string' ? (
        <Text style={textStyles}>{children}</Text>
      ) : (
        children
      )}
    </TouchableOpacity>
  );
};

// ==================== STYLES ====================

const styles = StyleSheet.create({
  button: {
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullWidth: {
    width: '100%',
  },
  
  // Primary Button (Red)
  primaryButton: {
    backgroundColor: '#D6334E',
  },
  primaryText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  
  // Secondary Button (Dark)
  secondaryButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  secondaryText: {
    fontSize: 15,
    color: '#FFFFFF',
  },
  
  // Danger Button (Bright Red)
  dangerButton: {
    backgroundColor: '#EF4444',
  },
  dangerText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  
  // Ghost Button (Transparent)
  ghostButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  ghostText: {
    fontSize: 15,
    color: '#FFFFFF',
  },
  
  // Disabled State
  disabledButton: {
    opacity: 0.5,
  },
  disabledText: {
    color: 'rgba(255, 255, 255, 0.5)',
  },
  
  // Text
  buttonText: {
    fontSize: 15,
    fontWeight: '500',
  },
});

export default CustomModalButton;

