import { useQuery } from "@tanstack/react-query";
import { QUERY_KEYS } from "lib/constants/query-keys";
import { fetchWalletBalance } from "wallet/WalletApi";

export const useStrigaWalletBalance = () => {
  return useQuery({
    queryKey: [QUERY_KEYS.walletBalance],
    queryFn: fetchWalletBalance,
    refetchInterval: 5000, // optional, auto-refresh every 5s
    staleTime: 10000, // optional, cache data for 10s
    retry: 1, // optional, retry once on failure
  });
}
