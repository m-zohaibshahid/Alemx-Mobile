import { AppTab } from '@app/wallet/common/components/AppTab/AppTab';
import { AppText, AppView } from '@app/wallet/common/components';
import { ListRenderItem, SectionList, ActivityIndicator } from 'react-native';
import {
  TransactionType,
} from '@app/wallet/screens/Wallet/constants';
import { DepositItem } from '@app/wallet/components/HistoryTabContent/components/DepositItem/DepositItem';
import { WithdrawalItem } from '@app/wallet/components/HistoryTabContent/components/WithdrawalItem/WithdrawalItem';
import { TransferItem } from '@app/wallet/components/HistoryTabContent/components/TransferItem/TransferItem';
import { SwapItem } from '@app/wallet/components/HistoryTabContent/components/SwapItem/SwapItem';
import { EmptyListPlaceholder } from '@app/wallet/components/EmptyListPlaceholder/EmptyListPlaceholder';
import { TransactionHistorySkeleton } from '@app/wallet/components/HistoryTabContent/components/TransactionHistorySkeleton/TransactionHistorySkeleton';

import React, { FC, useCallback, useMemo, useState, useEffect } from 'react';
import { useAppTheme } from '@app/wallet/common/theme';
import { transactionHistoryTabs } from '@app/wallet/screens/WalletDetails/constants';
import { groupTransactionsByDate } from '@app/wallet/components/HistoryTabContent/components/utils';
import { useCrossmintTransfers, useCrossmintTransfersInfinite } from 'wallet/useCrossmintWalletApi';

type UnionTransaction = any;
type TransferTransaction = any;
type DepositTransaction = any;
type WithdrawalTransaction = any;
type SwapTransaction = any;

export type HistoryTabContentProps = {
  assetSymbol?: string;
};

const dedupeTransfers = (transactions: any[]) => {
  const map = new Map();

  transactions.forEach(tx => {
    const key = `${tx.providerTxId ?? tx.id ?? tx.txHash ?? ''}-${tx.direction ?? ''}`;

    if (!map.has(key)) {
      map.set(key, tx);
      return;
    }

    const existing = map.get(key);

    if (tx.direction === 'outgoing') {
      map.set(key, tx);
    } else if (!existing) {
      map.set(key, tx);
    }
  });

  return Array.from(map.values());
};

const mapCrossmintTransfer = (tx: any): TransferTransaction => {
  const isOutgoing = tx.direction === 'outgoing';
  const backendType =
    tx.transactionType || tx.type || tx.tx_type || tx.transaction_type || tx.transfer_type || null;
  let mappedTransactionType = TransactionType.Transfer;
  if (backendType === 'DEPOSIT' || backendType === 'deposit') mappedTransactionType = TransactionType.Deposit;
  else if (backendType === 'WITHDRAWAL' || backendType === 'withdraw') mappedTransactionType = TransactionType.Withdrawal;
  else if (backendType === 'INTERNAL_TRANSFER' || backendType === 'internal_transfer') mappedTransactionType = TransactionType.Transfer;
  else if (backendType === 'EXCHANGE' || backendType === 'exchange' || backendType === 'SWAP') mappedTransactionType = TransactionType.Base;
  const decimals = 6;
  const floatAmount = parseFloat(tx.amount || '0');
  const rawAmount = Math.floor(floatAmount * Math.pow(10, decimals));

  return {
    id: tx.id,
    transactionType: mappedTransactionType,
    status: (tx.status || '').toLowerCase(),
    createdAt: tx.completedAt || tx.initiatedAt || '',
    completedAt: tx.completedAt || null,
    amount: rawAmount,
    amountUsd: floatAmount.toString(),

    cryptoAsset: {
      name: tx.currency,
      symbol: tx.currency,
      decimals: decimals,
      id: 1,
    },

    cryptoAssetId: 1,
    networkFee: tx.fee || '0',
    networkFeeUsd: '0',
    commissionTotalAmount: '0',
    commissions: [],
    externalId: tx.providerTxId,

    senderUser: isOutgoing
      ? { id: 0, email: '', username: '', address: '' }
      : {
        id: tx.counterparty?.userId || 0,
        email: '',
        username: tx.counterparty?.username || tx.counterparty?.nickname || '',
        address: '',
      },

    receiverUser: isOutgoing
      ? {
        id: tx.counterparty?.userId || 0,
        email: '',
        username: tx.counterparty?.username || tx.counterparty?.nickname || '',
        address: '',
      }
      : { id: 0, email: '', username: '', address: '' },

    txHash: tx.txHash,
    network: tx.network,
    memo: tx.memo,
    direction: tx.direction,
    counterpartyExternalId: tx.counterpartyExternalId,
  };
};

const HistoryList: FC<any> = ({
  assetSymbol,
  transactionType,
  renderItem,
  placeholder,
  allTransactions,
  onEndReached,
  isLoadingMore,
}) => {
  const {
    colors,
    cryptoCurrencyList: { contentContainerStyle },
  } = useAppTheme();

  const filteredTransactions = useMemo(() => {
    let filtered = allTransactions.filter(
      (tx: any) => tx.transactionType === transactionType
    );

    if (assetSymbol) {
      filtered = filtered.filter(
        (tx: any) => tx.cryptoAsset?.symbol === assetSymbol
      );
    }

    return filtered;
  }, [allTransactions, transactionType, assetSymbol]);

  const sections = useMemo(
    () => groupTransactionsByDate(filteredTransactions),
    [filteredTransactions]
  );

  return (
    <AppView flex={1}>
      <SectionList
        stickySectionHeadersEnabled={false}
        sections={sections}
        contentContainerStyle={contentContainerStyle}
        renderItem={renderItem}
        renderSectionHeader={({ section: { title } }) => (
          <AppText
            color={colors.inputItemColor}
            marginBottom={5}
            marginTop={10}>
            {title}
          </AppText>
        )}
        ListEmptyComponent={
          <EmptyListPlaceholder
            title={`You have no ${placeholder} yet. All your ${placeholder} will be displayed here.`}
          />
        }
        onEndReached={() => {
          if (onEndReached) onEndReached();
        }}
        onEndReachedThreshold={0.5}
        ListFooterComponent={isLoadingMore ? (
          <AppView paddingVertical={12} alignItems="center">
            <ActivityIndicator color="#D6334E" />
          </AppView>
        ) : null}
      />
    </AppView>
  );
};

export const HistoryTabContent: FC<HistoryTabContentProps> = ({
  assetSymbol,
}) => {

  const [activeTabIndex, setActiveTabIndex] = useState(0);
  const activeTab = transactionHistoryTabs[activeTabIndex];

  const tabTypeMap: Record<string, string> = {
    Deposits: 'DEPOSIT',
    Withdrawals: 'WITHDRAWAL',
    Transfer: 'INTERNAL_TRANSFER',
    Exchange: 'EXCHANGE',
  };

  const perPage = 20;

  const baseParams = useMemo(() => ({
    per_page: String(perPage),
    status: 'COMPLETED',
    type: tabTypeMap[activeTab] ?? null,
  }), [activeTab]);

  const {
    data: infiniteData,
    isLoading: crossmintLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useCrossmintTransfersInfinite(baseParams);

  console.log('Infinite Data:__________', infiniteData);

  const allRawTransfers = useMemo(() => {
    const pages = infiniteData?.pages ?? [];
    return pages.flatMap((p: any) => p?.transfers ?? p?.transactions ?? p ?? []);
  }, [infiniteData]);

  const mappedCrossmintTransfers = useMemo(() => {
    if (!allRawTransfers || !Array.isArray(allRawTransfers)) return [];
    const uniqueTransfers = dedupeTransfers(allRawTransfers);
    return uniqueTransfers.map(mapCrossmintTransfer);
  }, [allRawTransfers, activeTab]);

  const handleTabChange = (index: number) => {
    setActiveTabIndex(index);
  };

  const renderDepositItem = useCallback<ListRenderItem<any>>(
    ({ item }) => <DepositItem item={item as DepositTransaction} />,
    []
  );

  const renderWithdrawItem = useCallback<ListRenderItem<any>>(
    ({ item }) => <WithdrawalItem item={item as WithdrawalTransaction} />,
    []
  );

  const renderTransferItem = useCallback<ListRenderItem<any>>(
    ({ item }) => <TransferItem item={item as TransferTransaction} />,
    []
  );

  const renderSwapItem = useCallback<ListRenderItem<any>>(
    ({ item }) => <SwapItem item={item as SwapTransaction} />,
    []
  );

  return (
    <AppTab tabs={transactionHistoryTabs} onTabChange={handleTabChange}>
     {
        crossmintLoading ?
          <TransactionHistorySkeleton />
          :
          <HistoryList
            placeholder="deposits"
            renderItem={renderDepositItem}
            assetSymbol={assetSymbol}
            transactionType={TransactionType.Deposit}
            allTransactions={mappedCrossmintTransfers}
            isLoadingMore={isFetchingNextPage}
            onEndReached={() => {
              if (hasNextPage && !isFetchingNextPage) fetchNextPage();
            }}
          />

      }
       {
        crossmintLoading ?
          <TransactionHistorySkeleton />
          :
          <HistoryList
            placeholder="withdrawals"
            renderItem={renderWithdrawItem}
            assetSymbol={assetSymbol}
            transactionType={TransactionType.Withdrawal}
            allTransactions={mappedCrossmintTransfers}
            isLoadingMore={isFetchingNextPage}
            onEndReached={() => {
              if (hasNextPage && !isFetchingNextPage) fetchNextPage();
            }}
          />
      }
      {
        crossmintLoading ?
          <TransactionHistorySkeleton />
          : 
          <HistoryList
            placeholder="transfers"
            renderItem={renderTransferItem}
            assetSymbol={assetSymbol}
            transactionType={TransactionType.Transfer}
            allTransactions={mappedCrossmintTransfers}
            isLoadingMore={isFetchingNextPage}
            onEndReached={() => {
              if (hasNextPage && !isFetchingNextPage) fetchNextPage();
            }}
          />
       }
      {crossmintLoading ?
        <TransactionHistorySkeleton />
        :
        <HistoryList
          placeholder="exchange"
          renderItem={renderSwapItem}
          assetSymbol={assetSymbol}
          transactionType={TransactionType.Base}
          allTransactions={mappedCrossmintTransfers}
          isLoadingMore={isFetchingNextPage}
          onEndReached={() => {
            if (hasNextPage && !isFetchingNextPage) fetchNextPage();
          }}
        />
      }
    </AppTab>
  );
};