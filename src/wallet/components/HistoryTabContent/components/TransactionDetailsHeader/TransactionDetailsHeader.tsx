import { AppText, AppView } from '@app/wallet/common/components';
import { formatNumber } from '@app/wallet/common/utils/number';
import { FC, useMemo } from 'react';
// Wallet Redux types removed
type TransferTransaction = any;
type UnionTransaction = any;
import { useAppTheme } from '@app/wallet/common/theme';
import { TransactionType } from '@app/wallet/screens/Wallet/constants';
// Wallet Redux selectors removed

export const TransactionDetailsHeader: FC<{
  item: UnionTransaction;
  commission?: string;
  commissionInUsd?: number;
  isReceiver?: boolean;
}> = ({ item, commission, commissionInUsd, isReceiver }) => {
  const userInfo = null; // Wallet Redux removed
  const { colors } = useAppTheme();
  const amount = useMemo(() => {
  //   switch (item.transactionType) {
  //     case TransactionType.Deposit:
  //       return item.amount;
  //     case TransactionType.Withdrawal:
  //       return -item.amount;
  //     case TransactionType.Transfer:
  //       return userInfo?.id === (item as TransferTransaction).receiverUser.id
  //         ? Number(item.amount) - Number(commission)
  //         : -Number(item.amount);
  //     case TransactionType.Base:
  //       return item.amount;
  //     default:
  //       const _: never = item.transactionType;
  //       return _;
  //   }
  // }, [commission, item, userInfo?.id]);
 const value = Number(item.amount) / Math.pow(10, item.cryptoAsset.decimals);
    if (item.transactionType === TransactionType.Withdrawal) return -value;
    if (item.transactionType === TransactionType.Transfer) {
      return isReceiver ? value : -value;
    }
    return value;
  }, [item.amount, item.cryptoAsset.decimals, item.transactionType, isReceiver]);
  return (
    <AppView alignItems='center' marginVertical={20} gap={10}>
      <AppText
        maxWidth='75%'
        textAlign='center'
        textStyle='medium_26_32'
        color={amount > 0 ? colors.positiveStatus : colors.negativeStatus}>
        {`${amount > 0 ? '+' : ''}${formatNumber(
          amount,
          undefined,
          2,
          item.cryptoAsset.decimals
        )} `}
        {item.cryptoAsset.symbol}
      </AppText>
      <AppText
        textAlign='center'
        textStyle='regular_12_18'
        color={colors.inputLabelColor}>
        =
        {formatNumber(
          isReceiver
            ? Number(item.amountUsd) - Number(commissionInUsd ?? 0)
            : Number(item.amountUsd),
          'currency',
          2,
          item.cryptoAsset.decimals
        )}
      </AppText>
    </AppView>
  );
};
