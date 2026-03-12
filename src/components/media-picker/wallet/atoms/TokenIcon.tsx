import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import USDTIcon from 'assets/svgs/USDTIcon.svg';
import BitCoinIcon from 'assets/svgs/BitCoinIcon.svg';
import EthereumIcon from 'assets/svgs/ETH.svg';
import SolanaIcon from 'assets/svgs/solana-icon.svg';


interface TokenIconProps {
  symbol: string;
  size?: number;
}

export function TokenIcon({ symbol, size = 28 }: TokenIconProps) {
  const s = symbol?.toUpperCase() || '';
  if (s === 'USDT' || s === 'USDT_BSC') {
    return <USDTIcon width={size} height={size} />;
  }
  if (s === 'USDC') {
    return (
      <Image
        source={require('assets/images/Usdc.png')}
        style={{ width: size, height: size, resizeMode: 'contain' }}
      />
    );
  }
  if (s === 'BTC') {
    return <BitCoinIcon width={size} height={size} />;
  }
  if (s === 'ETH') {
    return <EthereumIcon width={size} height={size} />;
  }
  if (s === 'SOL') {
    return <SolanaIcon width={size} height={size} />;
  }
  return (
    <View
      style={[
        styles.fallback,
        { width: size, height: size, borderRadius: size / 2 },
      ]}
    >
      <Text style={[styles.fallbackText, { fontSize: size * 0.4 }]}>
        {s ? s.charAt(0) : '?'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fallback: {
    backgroundColor: '#6A6EFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});
