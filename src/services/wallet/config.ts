export const WalletConfig = {
  airdrop: '/wallet/airdrop',
  balance: '/wallet/balances',
  walletAddress: '/wallet/address',
  checkAirdrop: '/wallet/check-airdrop',
  withdraw: '/wallet/withdraw',
  transactions: '/wallet/transactions',
  points: '/wallet/points',
  unifiedBalance: '/user/unified-balance',
  crossmintWallets: '/wallet/ncw',
  walletBalances: '/wallet/ncw/balances',
  p2p: '/wallet/ncw/p2p',

  //striga integration
  fetchWalletBalance: '/striga/wallet/balance',
  strigaTradeRates: '/striga/trade/rates',
  strigaTradeSwap: '/striga/trade/swap',
  walletTransactionStatus: '/striga/wallet/transaction/status',
} as const;
