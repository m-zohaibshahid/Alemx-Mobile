import React, { FC, useCallback, useMemo } from 'react';
// Wallet Redux types removed
type TransferTransaction = any;
import {
  AppIcon,
  AppText,
  AppTouchable,
  AppView
} from '@app/wallet/common/components';
import { useAppTheme } from '@app/wallet/common/theme';
import { capitalizeFirstLetter } from '@app/wallet/common/utils/common';
import { formatNumber } from '@app/wallet/common/utils/number';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { WalletParamList } from '@app/wallet/navigation/types';
import { WalletRoute } from '@app/wallet/navigation/constants';
import dayjs from 'dayjs';
import { TransactionDetailsHeader } from '@app/wallet/components/HistoryTabContent/components/TransactionDetailsHeader/TransactionDetailsHeader';
// Wallet Redux selectors removed
import { AmountValue } from '@app/wallet/components/AmountValue/AmountValue';

export const TransferItem: FC<{ item: TransferTransaction }> = ({ item }) => {
  const { colors } = useAppTheme();
  const { navigate } = useNavigation<NavigationProp<WalletParamList>>();

  // Determine receiver based on transaction direction supplied by API
  const isReceiver = useMemo(() => item.direction === 'incoming', [item.direction]);

  const processingFee = useMemo(
    () => (
      <AmountValue
        symbol={item.cryptoAsset.symbol}
        value={Number(item.commissionTotalAmount)}
        Component={<AppText textStyle='medium_14_20' />}
      />
    ),
    [item.commissionTotalAmount, item.cryptoAsset.symbol]
  );

  const renderedRows: { [key: string]: string | React.ReactNode } = useMemo(
    () => ({
      'Transaction type': capitalizeFirstLetter(item.transactionType),
      'Processing fee': processingFee,
      [isReceiver ? 'Sender' : 'Receiver']: isReceiver
        ? item.senderUser?.username || item.senderUser?.email || ''
        : item.receiverUser?.username || item.receiverUser?.email || '',
      Date: dayjs(item.createdAt).format('MMM DD, YYYY [at] HH:mm')
    }),
    [
      isReceiver,
      item.createdAt,
      item.receiverUser.email,
      item.receiverUser.username,
      item.senderUser.email,
      item.senderUser.username,
      item.transactionType,
      processingFee
    ]
  );

  if (isReceiver) {
    delete renderedRows['Processing fee'];
  }

  const commission = useMemo(
    () =>
      item.commissionTotalAmount ??
      item.commissions.reduce(
        (acc: number, el: any) => acc + Number(el.commissionAmount),
        0
      ),
    [item.commissionTotalAmount, item.commissions]
  );

  const commissionInUsd = useMemo(
    () =>
      item.commissions.reduce(
        (acc: number, el: any) =>
          (Number(el.commissionType.commissionPercentage) / 100) * item.amount +
          acc,
        0
      ),
    [item.amount, item.commissions]
  );

  const onPress = useCallback(() => {
    navigate(WalletRoute.TransactionDetails, {
      header: (
        <TransactionDetailsHeader
          item={item}
          commission={commission}
          commissionInUsd={commissionInUsd}
          isReceiver={isReceiver}
        />
      ),
      title: `Transfer ${item.cryptoAsset.symbol}`,
      rows: renderedRows
    });
  }, [commission, commissionInUsd, isReceiver, item, navigate, renderedRows]);

  const amount = useMemo(
    () => {
      const baseAmount = Number(item.amount) / Math.pow(10, item.cryptoAsset.decimals);
      const commissionAmount = Number(commission) / Math.pow(10, item.cryptoAsset.decimals);
      return isReceiver
        ? baseAmount - commissionAmount
        : -baseAmount;
    },
    [commission, item.amount, item.cryptoAsset.decimals, isReceiver]
  );
  return (
    <AppTouchable
      onPress={onPress}
      backgroundColor={colors.primaryLightColor}
      height={64}
      flex={1}
      marginBottom={10}
      padding={10}
      borderRadius={8}
      borderWidth={1}
      flexDirection='row'
      alignItems='center'
      borderColor={colors.inputBorderColor}>
      <AppView width='10%'>
        <AppIcon
          marginRight={10}
          name='TransferTop'
          color={colors.inputLabelColor}
        />
      </AppView>

      <AppView width='45%'>
        <AppText textStyle='medium_14_20'>
          {capitalizeFirstLetter(item.transactionType)}
        </AppText>
        <AppText
          ellipsizeMode='middle'
          numberOfLines={1}
          textStyle='regular_12_18'>
          <AppText color={colors.inputLabelColor}>
              {isReceiver ? 'From' : 'To'}
            </AppText>{' '}
            {isReceiver
              ? item.senderUser?.username || item.senderUser?.email || ''
              : item.receiverUser?.username || item.receiverUser?.email || ''}
        </AppText>
      </AppView>
      <AppView width='45%' alignItems='flex-end'>
        <AppView flexDirection='row'>
          <AppText
            textStyle='medium_14_20'
            color={amount > 0 ? colors.positiveStatus : colors.negativeStatus}>
            {`${amount > 0 ? '+' : ''}`}
          </AppText>
          <AmountValue
            value={amount}
            Component={
              <AppText
                ellipsizeMode='middle'
                numberOfLines={1}
                textStyle='medium_14_20'
                color={
                  amount > 0 ? colors.positiveStatus : colors.negativeStatus
                }
              />
            }
          />
          <AppText
            textStyle='medium_14_20'
            color={amount > 0 ? colors.positiveStatus : colors.negativeStatus}>
            {' '}
            {item.cryptoAsset.symbol}
          </AppText>
        </AppView>
        <AppText textStyle='regular_12_18' color={colors.inputLabelColor}>
          =
          {formatNumber(
            isReceiver
              ? Number(item.amountUsd) - commissionInUsd
              : Number(item.amountUsd),
            'currency',
            2,
            item.cryptoAsset.decimals
          )}
        </AppText>
      </AppView>
    </AppTouchable>
  );
};
