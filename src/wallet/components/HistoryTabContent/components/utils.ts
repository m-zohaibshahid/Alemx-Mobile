// Wallet Redux types removed
type UnionTransaction = any;
import dayjs from 'dayjs';

export const groupTransactionsByDate = (
  transactionsList: UnionTransaction[]
) => {
  const grouped = transactionsList.reduce((acc, transaction) => {
    const date = dayjs(transaction.createdAt).format('DD-MM-YYYY');

    if (!acc[date]) {
      acc[date] = [];
    }
    acc[date].push(transaction);

    return acc;
  }, {} as Record<string, UnionTransaction[]>);

  return Object.keys(grouped).map(date => ({
    title: date.replaceAll('-', '.'),
    data: grouped[date]
  }));
};
