import React, { forwardRef } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Platform, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import ArrowLeft from 'wallet/common/components/AppIcon/icons/ArrowLeft';
import USDTIcon from 'assets/svgs/USDTIcon.svg';
import UsdcImage from 'assets/images/Usdc.png';
// import BitCoinIcon from 'assets/svgs/BitCoinIcon.svg';
import { CryptoCurrency, type AssetBalance } from 'types/services/wallet';
import { useCrossmintBalances } from 'wallet/useCrossmintWalletApi';

// Type for processed asset
interface ProcessedAsset {
  symbol: string;
  assetExternalId: string;
  assetId: number;
  balance: string;
  balanceUsd: string;
  name: string;
  displayBalance: string;
}

// Pure utility functions - defined outside component for better performance
const getCryptoIcon = (assetExternalId: string): React.ReactNode | null => {
  const key = (assetExternalId || '').toLowerCase();
  const iconMap: Record<string, () => React.ReactNode> = {
    [CryptoCurrency.USDT_BSC.toLowerCase?.() ?? 'usdt_bsc']: () => <USDTIcon width={28} height={28} />,
    usdxm: () => <Image source={UsdcImage} style={{ width: 34, height: 34, borderRadius: 17 }} />,
    usdc: () => <Image source={UsdcImage} style={{ width: 34, height: 34, borderRadius: 17 }} />,
  };

  const iconFactory = iconMap[key];
  return iconFactory ? iconFactory() : null;
};


// Process and transform assets data
const processAssets = (balancesByAsset: Record<string, AssetBalance> | undefined): ProcessedAsset[] => {
  if (!balancesByAsset) return [];

  return Object.values(balancesByAsset)
    .filter((asset): asset is AssetBalance => {
      // Filter out invalid assets
      return !!(
        asset &&
        asset.assetSymbol &&
        asset.assetExternalId &&
        asset.balance !== undefined
      );
    })
    .map((asset) => ({
      symbol: asset.assetSymbol, // Use assetSymbol from API, not the key
      assetExternalId: asset.assetExternalId,
      assetId: asset.assetId,
      balance: asset.balance,
      balanceUsd: asset.balanceUsd,
      name: asset.assetName || asset.assetSymbol,
      displayBalance: asset.balance,
    }))
    .sort((a, b) => {
      // Sort by balance (highest first), then by name
      const balanceA = parseFloat(a.balance) || 0;
      const balanceB = parseFloat(b.balance) || 0;
      if (balanceB !== balanceA) {
        return balanceB - balanceA;
      }
      return a.name.localeCompare(b.name);
    });
};

interface ChooseTokenSheetProps {
  selectedSymbol?: CryptoCurrency;
  onSelect?: (symbol: CryptoCurrency) => void;
  onCancel?: () => void;
}

function ChooseTokenSheet(
  { selectedSymbol, onSelect, onCancel }: ChooseTokenSheetProps,
) {
  const { data: crossmintData } = useCrossmintBalances();
  console.log('Balances from useCrossmintBalances:', crossmintData?.balances);
  const navigation = useNavigation<any>();

  const assets = React.useMemo(() => {
    // Map Crossmint balances response to the ProcessedAsset[] shape
    const items = crossmintData?.balances ?? [];
    const mapped = items
      .filter(Boolean)
      .map((b) => ({
        symbol: (b.symbol || '').toUpperCase(),
        assetExternalId: b.symbol || '',
        assetId: 0,
        balance: b.amount || '0',
        balanceUsd: '',
        name: (b.name || b.symbol || '').replace(/\u0000/g, ''),
        displayBalance: b.amount || '0',
      }))
      .sort((a, b) => {
        const balanceA = parseFloat(a.balance) || 0;
        const balanceB = parseFloat(b.balance) || 0;
        if (balanceB !== balanceA) return balanceB - balanceA;
        return a.name.localeCompare(b.name);
      });

    return mapped;
  }, [crossmintData]);

  console.log('Processed assets for ChooseTokenSheet:', assets);

  return (
    <View style={{ flex: 1, padding: 16 }}>
      <View style={styles.container}>
        <TouchableOpacity
          onPress={() => {
            navigation.goBack?.();
            onCancel?.();
          }}
          style={styles.topContainer}>
          <ArrowLeft color={'#FFFFFF'} />
        </TouchableOpacity>
        <View style={{ flex: 1, alignItems: 'center', marginRight: 36 }}>
          <Text style={{ color: 'white', fontSize: 18, fontWeight: '600' }}>Choose token</Text>
        </View>
      </View>

      <ScrollView style={{ flex: 1 }}>
        {assets && assets.length > 0 ? assets.map(asset => (
          <TouchableOpacity
            key={asset.assetExternalId}
            onPress={() => {
              onSelect?.(asset.assetExternalId as CryptoCurrency);
            }}
            style={{
              backgroundColor: '#1F2230',
              borderRadius: 12,
              paddingHorizontal: 16,
              paddingVertical: 14,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 10
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              {getCryptoIcon(asset.assetExternalId) || (
                <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: '#2B2C34', alignItems: 'center', justifyContent: 'center', marginRight: 10 }}>
                  <Text style={{ color: 'white', fontWeight: '700' }}>{asset.symbol[0]}</Text>
                </View>
              )}
              <View style={{ marginLeft: 10 }}>
                <Text style={{ color: 'white', fontSize: 16, fontFamily: 'Inter-Regular' }}>{asset.name}</Text>
                <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 13, fontFamily: 'Inter-Regular' }}>{asset.symbol}</Text>
              </View>
            </View>

            <View style={{ alignItems: 'flex-end' }}>
              <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 13, fontFamily: 'Inter-Regular' }}>{asset.displayBalance}</Text>
              {selectedSymbol === asset.assetExternalId && (
                <Text style={{ color: 'white', fontSize: 18 }}>✓</Text>
              )}
            </View>
          </TouchableOpacity>
        ))
          : (
            <Text style={{ color: 'rgba(255,255,255,0.6)', textAlign: 'center', marginTop: 16 }}>No assets</Text>
          )}
      </ScrollView>
    </View>
  );
}

export default forwardRef(ChooseTokenSheet);

const styles = StyleSheet.create({
  topContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    marginTop: Platform.OS === 'ios' ? 44 : 16,
  }
});