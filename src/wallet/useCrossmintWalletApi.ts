import { useQuery, useMutation } from '@tanstack/react-query';
import { useInfiniteQuery } from '@tanstack/react-query';
import {
    getCrossmintWalletsApi,
    createCrossmintWalletApi,
    getCrossmintBalancesApi,
    createCrossmintTransaction,
    listCrossmintTransactions,
    withdrawCrossmintWallet,
    getCrossmintNetworks,
    getCrossmintDepositAddress,
    createCrossmintP2PTransfer,
    CrossmintTransactionPayload,
    getCrossmintTransfers
} from './WalletApi';
import { GetCrossmintTransfersParams } from './screens/Wallet/hooks/type';

// Get Crossmint wallets
export const useCrossmintWallets = () =>
    useQuery({
        queryKey: ['crossmintWallets'],
        queryFn: getCrossmintWalletsApi,
    });

// Create Crossmint wallet
export const useCreateCrossmintWallet = () =>
    useMutation({
        mutationFn: createCrossmintWalletApi,
    });

// Get Crossmint balances
export const useCrossmintBalances = (asset?: string | null) =>
    useQuery({
        queryKey: ['crossmintBalances', asset],
        queryFn: () => getCrossmintBalancesApi(asset == null ? null : undefined),
    });

// Create Crossmint transaction
export const useCreateCrossmintTransaction = () =>
    useMutation({
        mutationFn: (data: CrossmintTransactionPayload) => createCrossmintTransaction(data),
    });

// List Crossmint transactions
export const useListCrossmintTransactions = (params?: {
    page?: string;
    per_page?: string;
    date_from?: string;
    date_to?: string;
}) =>
    useQuery({
        queryKey: ['crossmintTransactions', params],
        queryFn: () => listCrossmintTransactions(params),
    });

// Withdraw from Crossmint wallet
export const useWithdrawCrossmintWallet = () =>
    useMutation({
        mutationFn: withdrawCrossmintWallet,
    });

// Get Crossmint networks
export const useCrossmintNetworks = (asset: string) =>
    useQuery({
        queryKey: ['crossmintNetworks', asset],
        queryFn: () => getCrossmintNetworks(asset),
        enabled: !!asset,
    });

// Get Crossmint deposit address
export const useCrossmintDepositAddress = () =>
    useMutation({
        mutationFn: getCrossmintDepositAddress,
    });

// Create Crossmint P2P transfer
export const useCreateCrossmintP2PTransfer = () =>
    useMutation({
        mutationFn: createCrossmintP2PTransfer,
    });

export const useCrossmintTransfers = (
  params?: GetCrossmintTransfersParams
) =>
  useQuery({
    queryKey: ['crossmintTransfers', params],
    queryFn: () => getCrossmintTransfers(params),
  });

export const useCrossmintTransfersInfinite = (
    params?: GetCrossmintTransfersParams
) =>
    useInfiniteQuery<any>({
        queryKey: ['crossmintTransfersInfinite', params],
        queryFn: ({ pageParam = '1' as string }) =>
            getCrossmintTransfers({ ...params, page: String(pageParam) }),
        initialPageParam: '1',
        getNextPageParam: (lastPage: any, pages: any[]) => {
            const list = lastPage?.transfers ?? lastPage?.transactions ?? lastPage ?? [];
            const perPage = params?.per_page ? Number(params.per_page) : 20;
            if (!Array.isArray(list)) return undefined;
            if (list.length < perPage) return undefined;
            return String(pages.length + 1);
        },
    });