import {
  AppText,
  AppTouchable,
  AppView,
  CurrencyIcon,
  useAppBottomDrawer
} from '@app/wallet/common/components';
import { useAppTheme } from '@app/wallet/common/theme';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { WalletParamList } from '@app/wallet/navigation/types';
import { accountValueButtonsList } from '@app/wallet/screens/Wallet/components/AccountValue/constants';
import { formatNumber } from '@app/wallet/common/utils/number';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { SelectMethodModalContent } from '@app/wallet/modals/SelectMethodModalContent/SelectMethodModalContent';
import { AccountValueButtonsId } from '@app/wallet/screens/Wallet/components/AccountValue/types';
import { SelectMethodModalItem } from '@app/wallet/modals/SelectMethodModalContent/types';
import { WalletRoute } from '@app/wallet/navigation/constants';
import PopoverMenuModal from 'components/popover-menu-modal';
import ArrowDownChevron from 'assets/svgs/arrow-down.svg';
import { useWalletBalances } from 'services/wallet/get-wallet-balances';
import { useKycStatus } from 'services/wallet/use-kyc-status';
import { AccountValueSkeleton } from './AccountValueSkeleton';
import { useCrossmintBalances } from 'wallet/useCrossmintWalletApi';


// Removed mock data - now using real API data from useUnifiedBalance

// Currency icon component for the popover
export function AccountValue() {
  const { colors } = useAppTheme();
  const { navigate } = useNavigation<NavigationProp<WalletParamList>>();
  const { openBottomDrawer, closeBottomDrawer } = useAppBottomDrawer();
  const [selectedCurrency, setSelectedCurrency] = useState<string>('USD');
  const [currencyPopupVisible, setCurrencyPopupVisible] = useState(false);
  const { data: crossMintBalances, refetch } = useCrossmintBalances();

  const { data: unifiedBalanceData, isLoading: isLoadingBalance } = useWalletBalances();

  useEffect(() => {
    refetch();
  }, [refetch]);

  // const totalBalanceUsd = Number(unifiedBalanceData?.total_portfolio_usd ?? 0);

  // Show skeleton while loading (only on initial load, not on refetch)
  // Note: This check must be AFTER all hooks to avoid "Rendered more hooks" error
  // Mock data - 12 assets (static for now)
  console.log('unifiedBalanceData', unifiedBalanceData);
  const assetsCount = unifiedBalanceData?.balances.length ?? 0;


  const onTransfer = useCallback(
    ({ title, items }: { title: string; items: SelectMethodModalItem[] }) => {
      openBottomDrawer({
        body: <SelectMethodModalContent items={items} onClose={closeBottomDrawer} />, 
        closeOnBackdropPress: true,
        title,
      });
    },
    [openBottomDrawer, closeBottomDrawer, navigate]
  );

  const handleCurrencySelect = useCallback((currency: string) => {
    setSelectedCurrency(currency);
  }, []);

  // Static currency metadata for popover + label
  const staticCurrencies = useMemo(
    () =>
      unifiedBalanceData?.balances.map(balance => ({
        code: balance.asset_symbol,
        name: balance.asset_name,
        // Available balance in USD for filtering (> 0 only)
        availableBalanceUsd: Number(balance.available_balance_usd ?? 0)
      })) ?? [],
    [unifiedBalanceData]
  );

  // Get the asset name for the selected currency
  const currencyLabel = useMemo(() => {
    const currency = staticCurrencies.find(c => c.code === selectedCurrency);
    return currency?.name ?? selectedCurrency;
  }, [selectedCurrency, staticCurrencies]);

  // Build menu items - show only currencies with available balance > 0
  const currencyMenuItems = useMemo(
    () =>
      staticCurrencies
        .filter(item => item.availableBalanceUsd > 0)
        .map(item => ({
          icon: <CurrencyIcon symbol={item.code} size={24} />,
          text: item.code,
          textColor: '#FFFFFF',
          onPress: () => handleCurrencySelect(item.code)
        })),
    [staticCurrencies, handleCurrencySelect]
  );

  const onPressHandler = useCallback(
    (id: AccountValueButtonsId) => {
      switch (id) {
        case AccountValueButtonsId.Deposit:
          onTransfer({
            title: 'Select withdraw method',
            items: [
              {
                icon: 'Dollar',
                title: 'Crypto',
                subtitle:
                  'Deposit crypto to your wallet from another on-chain wallet or exchange',
                action: () => navigate(WalletRoute.Deposit)
              },
              {
                disabled: true,
                icon: 'Money',
                title: 'Fiat',
                subtitle:
                  'Deposit cash to your wallet with bank transfer or using a credit card.',
                action: () => navigate(WalletRoute.Deposit)
              }
            ]
          });
          break;
        case AccountValueButtonsId.Withdraw:
          onTransfer({
            title: 'Choose type of deposit',
            items: [
              {
                icon: 'Dollar',
                title: 'Crypto',
                subtitle:
                  'Withdraw crypto to a wallet, exchange, or ALEMX address',
                action: () => navigate(WalletRoute.Withdraw),
              },
              // {
              //   disabled: true,
              //   icon: 'Money',
              //   title: 'Credit card',
              //   subtitle:
              //     'Withdraw cash to any credit card from any bank in the world.',
              //   action: () => navigate(WalletRoute.Deposit)
              // },
              {
                icon: 'Transfer',
                title: 'Transfer',
                subtitle: 'Send crypto through username to another ALEMX user.',
                action: () => navigate(WalletRoute.TransferUser)
              }
            ]
          });
          break;
        case AccountValueButtonsId.Buy:
          navigate(WalletRoute.SellDetails, {
            actionType: 'buy',
          });
          break;
        case AccountValueButtonsId.SellDetails:
          navigate(WalletRoute.SellDetails, {
            actionType: 'sell',
          });
          break;
        case AccountValueButtonsId.History:
          navigate(WalletRoute.History);
          break;
        case AccountValueButtonsId.Swap:
          navigate(WalletRoute.Swap);
          break;
        default:
          const _: never = id;
          break;
      }
    },
    [navigate, onTransfer]
  );

  // Show skeleton while loading (only on initial load, not on refetch)
  // Early return AFTER all hooks to avoid hooks count mismatch
  const shouldShowSkeleton = isLoadingBalance && !unifiedBalanceData;

  if (shouldShowSkeleton) {
    return <AccountValueSkeleton />;
  }

  return (
    <>
      <AppView
        backgroundColor={colors.primaryLightColor}
        borderRadius={8}
        height={173}
        borderWidth={1}
        borderColor={colors.inputBorderColor}
        overflow='hidden'
        width='100%'
        opacity={1}
      // pointerEvents={isUserKycAccountNotCreated ? 'none' : 'auto'}
      >
        <AppView paddingHorizontal={15} flex={1}>
          <AppView
            flex={1}
            flexDirection='row'
            alignItems='center'
            justifyContent='space-between'>
            <AppView>
              <AppText textStyle='regular_12_18' color={colors.inputLabelColor}>
                VOLUME
              </AppText>
              {/* <AppTouchable
                onPress={() => setCurrencyPopupVisible(true)}
                flexDirection='row'
                alignItems='center'
                gap={4}
                marginTop={2}>
                <AppText textStyle='regular_12_18' color={colors.inputLabelColor}>
                  Show in
                </AppText>
                <AppText
                  textStyle='regular_12_18'
                  color={colors.white}
                  style={{ paddingLeft: 4 }}
                >
                  {currencyLabel}
                </AppText>
                <ArrowDownChevron
                  color={colors.inputLabelColor}
                  width={12}
                  height={12}
                  style={{ marginLeft: 2 }}
                />
              </AppTouchable> */}
            </AppView>
            <AppText
              textStyle='regular_12_18'
              color={colors.inputLabelColor}>{`${crossMintBalances?.balances?.length ?? 0} ASSET${(crossMintBalances?.balances?.length ?? 0) > 1 ? 'S' : ''
                }`}</AppText>
          </AppView>
          <AppView justifyContent='center' flex={1}>
            <AppText textStyle='medium_26_32'>
              {/* TODOS: */}

              {/* {selectedCurrency === 'USD' ? '$' : ''}
              {formatNumber(
                Number(selectedCurrencyBalance),
                'decimal',
                2,
                2
              )}{selectedCurrency !== 'USD' ? ` ${selectedCurrency}` : ''} */}

              ${crossMintBalances?.balances?.[0]?.amount}
            </AppText>
          </AppView>
        </AppView>
        <AppView
          borderTopWidth={1}
          borderTopColor={colors.inputBorderColor}
          flexDirection='row'
          justifyContent='space-evenly'
          alignItems='center'
          height={68}>
          {accountValueButtonsList.map(({ Button, title, id }) => {
            const isDisabled = id === AccountValueButtonsId.Swap;
            return (
              <AppTouchable
                disabled={isDisabled}
                onPress={() => onPressHandler(id)}
                flex={1}
                alignItems='center'
                opacity={1}
                key={title}>
                <Button color={isDisabled ? colors.inputItemColor : colors.white} />
                <AppText color={isDisabled ? colors.inputItemColor : colors.white}>
                  {title}
                </AppText>
              </AppTouchable>
            );
          })}
        </AppView>
      </AppView>

      <PopoverMenuModal
        visible={currencyPopupVisible}
        onClose={() => setCurrencyPopupVisible(false)}
        items={currencyMenuItems}
        minWidth={200}
        anchor={{ top: 230, left: 30 }}
        backgroundColor="#2F3142E5"
      />
    </>
  );
}
