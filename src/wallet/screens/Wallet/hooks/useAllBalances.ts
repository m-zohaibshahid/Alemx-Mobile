import { useQuery } from '@tanstack/react-query';
import { getAllBalancesApi } from 'wallet/WalletApi';
import { AssetBalance, GetAllBalancesResponse } from './type';

export const useBalances = (enableAutoRefetch: boolean = true) => {
    return useQuery<GetAllBalancesResponse & { fiat: AssetBalance[]; crypto: AssetBalance[] }, Error>({
        queryKey: ['balances'],

        queryFn: async () => {
            const data = await getAllBalancesApi();

            const fiat: AssetBalance[] = [];
            const crypto: AssetBalance[] = [];

            data.balances.forEach((b) => {
                if (b.asset_type.toUpperCase() === 'FIAT') fiat.push(b);
                else crypto.push(b);
            });

            return { ...data, fiat, crypto };
        },

        staleTime: 5 * 60 * 1000, 
        gcTime: 10 * 60 * 1000,
        retry: 1,
        refetchInterval: enableAutoRefetch ? 5 * 60 * 1000 : false,
        refetchIntervalInBackground: true,
        refetchOnWindowFocus: true,
    });
};
