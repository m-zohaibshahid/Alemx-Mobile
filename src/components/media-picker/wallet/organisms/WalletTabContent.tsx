import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import {
  WalletHeader,
  AmountSection,
  QuickAddButtonsRow,
  TokenSelectorCard,
} from '../molecules';
import { BalanceText } from '../atoms';
import type { WalletTabContentProps } from '../types';
import type { AssetBalance } from 'types/services/wallet';
import { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { useCrossmintWallets } from 'services/wallet/get-crossmint-wallets';
import { useWalletBalancesApi } from 'services/wallet/get-wallet-balances-api';

/** Display "USDT" instead of "USDT_BSC" for the selected token. */
function toDisplaySymbol(symbol: string | undefined): string {
  if (!symbol) return 'USDT';
  return symbol === 'USDT_BSC' ? 'USDT' : symbol;
}

function formatBalance(asset: AssetBalance | undefined): string {
  const raw = asset?.balance;
  const parsed = Number.parseFloat(raw ?? '0');
  if (!Number.isFinite(parsed)) return '0.0000';
  return parsed.toFixed(4);
}

/**
 * Get price per 1 unit of asset in USDT (from balanceUsd/balance), or null if USDT or no data.
 */
function getPricePerUnitInUsdt(
  symbol: string,
  asset: AssetBalance | undefined
): number | null {
  if (symbol === 'USDT' || symbol === 'USDT_BSC' || !asset) return null;
  const bal = parseFloat(asset.balance || '0');
  const balUsd = parseFloat(asset.balanceUsd || '0');
  if (!bal || !balUsd) return null;
  const price = balUsd / bal;
  return Number.isFinite(price) ? price : null;
}

/**
 * Dynamic conversion: entered amount in selected token → equivalent in USDT.
 * Returns e.g. "≈ 108.47 USDT" for 0.001 BTC, or null when USDT or no price.
 */
function getAmountToUsdtConversion(
  amount: string,
  symbol: string,
  asset: AssetBalance | undefined
): string | null {
  const price = getPricePerUnitInUsdt(symbol, asset);
  if (price == null) return null;
  const parsed = Number.parseFloat(amount || '0');
  if (!Number.isFinite(parsed) || parsed <= 0) return null;
  const usdtValue = parsed * price;
  return `≈ ${usdtValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDT`;
}

export function WalletTabContent({
  amount,
  onAmountChange,
  selectedAsset,
  selectedSymbol,
  onChooseToken,
  onSend,
  onClose,
  addQuick,
  setMax,
  isSending,
  recipientUserId,
}: WalletTabContentProps) {


  const rawSymbol = selectedAsset?.assetSymbol || selectedSymbol;
  const displaySymbol = toDisplaySymbol(rawSymbol);
  const currencyLabel = rawSymbol === 'SECONDS' ? 'Alem Seconds' : displaySymbol;
  const subtext = rawSymbol === 'SECONDS' ? 'Open wallet' : 'Choose token';
  const formattedBalance = formatBalance(selectedAsset);
  const conversionText = getAmountToUsdtConversion(amount, rawSymbol, selectedAsset);
  const parsedAmount = (() => {
    const n = Number.parseFloat(amount);
    return Number.isFinite(n) ? n : 0;
  })();
  const hasPositiveAmount = parsedAmount > 0;
  const availableBalance = Number.parseFloat(selectedAsset?.balance ?? '0') || 0;
  const hasBalance = availableBalance > 0;
  const canSend =
    hasPositiveAmount &&
    !!recipientUserId &&
    !isSending &&
    hasBalance &&
    parsedAmount <= availableBalance;

  return (
    <BottomSheetScrollView
      className="flex-1 bg-[#131420]"
      contentContainerStyle={{ paddingBottom: 24 }}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={{height:'90%',justifyContent:"center" }}>
      <AmountSection
        amount={amount}
        currency={currencyLabel}
        conversionText={conversionText}
        onAmountChange={onAmountChange}
        editable
      />
      <QuickAddButtonsRow
        onAdd={addQuick}
        onMax={setMax}
        availableBalance={availableBalance}
        currentAmount={parsedAmount}
      />
      </View>
      <View className="px-5">
        <BalanceText balance={formattedBalance} symbol={displaySymbol} />
      </View>
      <View className="px-4 mt-3">
        <TokenSelectorCard
          symbol={rawSymbol}
          label={currencyLabel}
          subtext={subtext}
          onPress={onChooseToken}
        />
        <TouchableOpacity
          disabled={!canSend}
          onPress={onSend}
          className={`mt-4 rounded-xl py-3.5 items-center ${canSend ? 'bg-[#D6334E]' : 'bg-[#FFFFFF0D]'}`}
          activeOpacity={0.7}
        >
          <Text
            className={`text-[15px] ${canSend ? 'text-white' : 'text-[#FFFFFF66]'}`}
          >
            {hasPositiveAmount ? `Send ${amount} ${currencyLabel}` : 'Send'}
          </Text>
        </TouchableOpacity>
      </View>
    </BottomSheetScrollView>
  );
}
