import { useCrossmintBalances } from 'wallet/useCrossmintWalletApi';
import useTransactions from 'services/wallet/use-transactions';

export function useHomeWidgetsData() {
  const { data: crossmintData, isLoading: isLoadingCrossmint, error: crossmintError } = useCrossmintBalances();
  const unifiedBalance = (crossmintData?.balances ?? []).reduce((acc: number, cur: any) => {
    const amt = cur?.amount ?? cur?.balance ?? 0;
    const n = typeof amt === 'string' ? Number(amt) : Number(amt ?? 0);
    return acc + (Number.isFinite(n) ? n : 0);
  }, 0);

  const isLoadingUnifiedBalance = Boolean(isLoadingCrossmint);
  const unifiedBalanceError = crossmintError ? (crossmintError as any)?.message ?? String(crossmintError) : null;
  const {
    data: transactionsData,
    isLoading: isLoadingTransactions,
    error: transactionsErrorObj
  } = useTransactions({ refetchInterval: false });
  const transactions: any[] = transactionsData?.pages
    .map((p: any) => p.data?.data ?? [])
    .flat() ?? [];
  const transactionsError = transactionsErrorObj ? (transactionsErrorObj as any)?.message ?? String(transactionsErrorObj) : null;

  return {
    unifiedBalance,
    isLoadingUnifiedBalance,
    unifiedBalanceError,
    transactions,
    isLoadingTransactions,
    transactionsError
  };
}

export default useHomeWidgetsData;


