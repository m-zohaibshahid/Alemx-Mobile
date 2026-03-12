import React from 'react';
import { TouchableOpacity, View, Text, StyleSheet } from 'react-native';
import { TokenIcon } from '../atoms';
import type { ProcessedAsset } from '../types';

/** Design tokens matching main wallet (BalanceItem / CryptoListItem): card, icon, symbol, name, balance right-aligned */
const CARD_BG = '#20233A';
const CARD_BORDER = '#303240';
const PRIMARY_TEXT = '#FFFFFF';
const SECONDARY_TEXT = '#8C8D95';
const ICON_SIZE = 40;

interface TokenListItemProps {
  asset: ProcessedAsset;
  isSelected: boolean;
  onPress: () => void;
  isLast?: boolean;
}

export function TokenListItem({
  asset,
  isSelected,
  onPress,
  isLast = false,
}: TokenListItemProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.row, !isLast && styles.rowBorder]}
      activeOpacity={0.7}
    >
      <View style={styles.left}>
          <TokenIcon symbol={asset.symbol} size={ICON_SIZE} />
        <View style={styles.textBlock}>
          <Text style={styles.symbol}>{asset.symbol}</Text>
          <Text style={styles.name}>{asset.displayBalance} {asset.name}</Text>
        </View>
      </View>
      {isSelected ? (
        <Text style={styles.checkmark}>✓</Text>
      ) : null}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 20,
    backgroundColor: 'transparent',
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  textBlock: {
    marginLeft: 16,
  },
  symbol: {
    color: PRIMARY_TEXT,
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
  },
  name: {
    color: SECONDARY_TEXT,
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 18,
    marginTop: 2,
  },
  balance: {
    color: '#FFFFFF99',
    fontSize: 13,
    marginTop: 2,
  },
  checkmark: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
});
