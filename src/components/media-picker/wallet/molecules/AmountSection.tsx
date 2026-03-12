import React from 'react';
import { View } from 'react-native';
import { AmountDisplay, ConversionLine } from '../atoms';

interface AmountSectionProps {
  amount: string;
  currency: string;
  conversionText?: string | null;
  onAmountChange?: (value: string) => void;
  editable?: boolean;
}

export function AmountSection({
  amount,
  currency,
  conversionText,
  onAmountChange,
  editable = true,
}: AmountSectionProps) {
  return (
    <View className="items-center mt-2">
      <AmountDisplay
        amount={amount}
        currency={currency}
        onAmountChange={onAmountChange}
        editable={editable}
      />
      {conversionText ? (
        <ConversionLine text={conversionText} />
      ) : null}
    </View>
  );
}
