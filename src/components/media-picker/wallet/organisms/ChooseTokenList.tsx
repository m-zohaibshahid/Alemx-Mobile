import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { ChooseTokenHeader, TokenListItem } from '../molecules';
import type { ChooseTokenListProps, ProcessedAsset } from '../types';

/** Static list for now – design matches token picker UI (dark list, icon + name + balance, checkmark for selected). */
const STATIC_TOKEN_LIST: ProcessedAsset[] = [
  {
    symbol: 'USDT',
    assetExternalId: 'USDT_BSC',
    assetId: 1,
    balance: '2980.53',
    balanceUsd: '2980.53',
    name: 'USDT',
    displayBalance: '2,980.53 USDT',
  },
  {
    symbol: 'BTC',
    assetExternalId: 'BTC',
    assetId: 2,
    balance: '0.7954',
    balanceUsd: '0',
    name: 'Bitcoin',
    displayBalance: '0.7954 BTC',
  },
  {
    symbol: 'ETH',
    assetExternalId: 'ETH',
    assetId: 3,
    balance: '2.312',
    balanceUsd: '0',
    name: 'Ethereum',
    displayBalance: '2.312 ETH',
  },
  {
    symbol: 'SOL',
    assetExternalId: 'SOL',
    assetId: 4,
    balance: '42.3',
    balanceUsd: '0',
    name: 'Solana',
    displayBalance: '42.3 SOL',
  },
];

export function ChooseTokenList({
  assets: assetsProp,
  selectedSymbol,
  onSelect,
}: ChooseTokenListProps) {
  const assets = assetsProp?.length ? assetsProp : STATIC_TOKEN_LIST;

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.listContainer}>
          {assets.map((asset, index) => (
            <TokenListItem
              key={asset.assetExternalId}
              asset={asset}
              isSelected={selectedSymbol === asset.assetExternalId}
              onPress={() => onSelect(asset.assetExternalId)}
              isLast={index === assets.length - 1}
            />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#131420',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 12,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  listContainer: {
    backgroundColor: '#181A2A',
    borderRadius:20,
    overflow: 'hidden',
    marginTop: 4,
  },
});
