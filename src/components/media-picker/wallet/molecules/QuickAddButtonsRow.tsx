import React from 'react';
import { View } from 'react-native';
import { QuickAddButton } from '../atoms';

const QUICK_AMOUNTS = [5, 10, 25] as const;

interface QuickAddButtonsRowProps {
  onAdd: (value: number) => void;
  onMax: () => void;
  /** Total available balance for the currently selected asset. */
  availableBalance: number;
  /** Currently entered amount (already typed/added). */
  currentAmount: number;
}

export function QuickAddButtonsRow({
  onAdd,
  onMax,
  availableBalance,
  currentAmount,
}: QuickAddButtonsRowProps) {
  const remaining = Math.max(0, availableBalance - currentAmount);
  const hasRemaining = remaining > 0;

  return (
    <View className="flex-row justify-center mt-4">
      {QUICK_AMOUNTS.map((val) => (
        <QuickAddButton
          key={val}
          label={`+${val}`}
          onPress={() => onAdd(val)}
          disabled={!hasRemaining || val > remaining}
        />
      ))}
      <QuickAddButton label="Max" onPress={onMax} disabled={!hasRemaining} />
    </View>
  );
}
