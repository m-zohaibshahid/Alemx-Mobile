import { FC, useCallback } from 'react';
import { AppScreen } from '@app/wallet/common/components';
import { AppTab } from '@app/wallet/common/components/AppTab/AppTab';
import { DigitalAssetsTab } from '@app/wallet/screens/Wallet/components/DigitalAssetsTab/DigitalAssetsTab';
import { BankCardsTab } from '@app/wallet/screens/Wallet/components/BankCardsTab/BankCardsTab';
import { walletTabs } from '@app/wallet/screens/Wallet/constants';
export const WalletScreen: FC = () => {

  const renderDigitalAssetsTab = useCallback(() => <DigitalAssetsTab />, []);
  const renderBankCardsTab = useCallback(() => <BankCardsTab />, []);

  return (
    <AppScreen paddingBottom={0} title='Wallet' noScroll showBackArrow={false}>
        <AppTab tabs={walletTabs}>
          {[renderDigitalAssetsTab, renderBankCardsTab]}
        </AppTab>
    </AppScreen>
  );
};
