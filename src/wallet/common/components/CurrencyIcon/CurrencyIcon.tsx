import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { getCurrencyIcon, hasCurrencyIcon } from '@app/wallet/components/BalancesList/currencyIcons';
import { AppImage } from '@app/wallet/common/components/AppImage/AppImage';

export interface CurrencyIconProps {
  /**
   * Currency symbol (e.g., 'BTC', 'ETH', 'USD', 'EUR')
   */
  symbol: string;
  /**
   * Icon size (width and height)
   * @default 24
   */
  size?: number;
  /**
   * Custom background color for fallback (first letter)
   * @default '#627EEA'
   */
  fallbackBgColor?: string;
  /**
   * Custom text color for fallback
   * @default '#FFFFFF'
   */
  fallbackTextColor?: string;
  /**
   * Custom border color for fallback
   */
  fallbackBorderColor?: string;
}

/**
 * CurrencyIcon Component
 * 
 * Displays currency icon if available, otherwise shows first letter of currency symbol
 * Can be used across the wallet part for consistent currency icon display
 * 
 * @example
 * ```tsx
 * <CurrencyIcon symbol="BTC" size={32} />
 * <CurrencyIcon symbol="EUR" size={24} />
 * ```
 */
export const CurrencyIcon: React.FC<CurrencyIconProps> = ({
  symbol,
  size = 24,
  fallbackBgColor = '#627EEA',
  fallbackTextColor = '#FFFFFF',
  fallbackBorderColor,
}) => {
  const upperSymbol = symbol.toUpperCase();
  const IconComponent = getCurrencyIcon(upperSymbol);
  const hasIcon = hasCurrencyIcon(upperSymbol);

  // If icon exists, render it
  if (hasIcon && IconComponent) {
    if (typeof IconComponent === 'number') {
      return <AppImage source={IconComponent} width={size} height={size} />;
    }

    const SvgIcon = IconComponent as React.ComponentType<{ width?: number; height?: number }>;
    return <SvgIcon width={size} height={size} />;
  }

  // Fallback: Show first letter of currency symbol
  const firstLetter = upperSymbol.charAt(0);
  const borderRadius = size / 2;

  return (
    <View
      style={[
        styles.fallbackContainer,
        {
          width: size,
          height: size,
          borderRadius,
          backgroundColor: fallbackBgColor,
          borderWidth: fallbackBorderColor ? 1.5 : 0,
          borderColor: fallbackBorderColor,
        },
      ]}>
      <Text
        style={[
          styles.fallbackText,
          {
            color: fallbackTextColor,
            fontSize: size * 0.4, // Responsive font size based on icon size
          },
        ]}>
        {firstLetter}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  fallbackContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackText: {
    fontWeight: '600',
  },
});

