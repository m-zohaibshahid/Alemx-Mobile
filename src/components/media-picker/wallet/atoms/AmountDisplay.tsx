import React from 'react';
import { View, Text, TextInput } from 'react-native';

interface AmountDisplayProps {
  amount: string;
  currency: string;
  onAmountChange?: (value: string) => void;
  editable?: boolean;
}

export function AmountDisplay({
  amount,
  currency,
  onAmountChange,
  editable = true,
}: AmountDisplayProps) {
  if (editable && onAmountChange) {
    return (
      <View style={{ alignItems: 'center', justifyContent: 'center', width: '100%' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
          <TextInput
            value={amount}
            onChangeText={onAmountChange}
            keyboardType="decimal-pad"
            style={{
              color: '#FFFFFF',
              fontSize: 60,
              fontWeight: '600',
              paddingVertical: 0,
              minWidth: 60,
              textAlign: 'center',
            }}
            cursorColor="#FFFFFF"
            selectionColor="rgba(255,255,255,0.3)"
          />
          <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 18, marginLeft: 6 }}>{currency}</Text>
        </View>
      </View>
    );
  }
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center', width: '100%' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: '#FFFFFF', fontSize: 48, fontWeight: '600', textAlign: 'center' }}>
          {amount || '0'}
        </Text>
        <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 18, marginLeft: 6 }}>{currency}</Text>
      </View>
    </View>
  );
}
