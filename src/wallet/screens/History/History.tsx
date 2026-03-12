import { FC } from 'react';
import { AppScreen } from '@app/wallet/common/components';
import { HistoryTabContent } from '@app/wallet/components/HistoryTabContent/HistoryTabContent';
import { useCrossmintTransfers } from 'wallet/useCrossmintWalletApi';

export const HistoryScreen: FC = () => {
  return (
    <AppScreen title="History" noScroll>
      <HistoryTabContent
        assetSymbol={undefined}
      />
    </AppScreen>
  );
};
