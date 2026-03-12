import { FC, useState, useCallback, useMemo, useEffect } from 'react';
import { ScrollView, Dimensions, FlatList } from 'react-native';
import dayjs from 'dayjs';
import { useNavigation } from '@react-navigation/native';
import type { NavigationProp } from '@react-navigation/native';
import { WalletParamList } from '@app/wallet/navigation/types';
import { WalletRoute } from '@app/wallet/navigation/constants';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH * 0.9;
const CARD_HEIGHT = CARD_WIDTH / 1.6;
import {
  AppText,
  AppView,
  AppTouchable,
  AppIcon,
  AppInput
} from '@app/wallet/common/components';
import { useAppTheme } from '@app/wallet/common/theme';
import { formatNumber } from '@app/wallet/common/utils/number';
import SettingIcon from 'assets/svgs/setting-icon.svg';
import FreezeIcon from 'assets/svgs/freeze.svg';
import StatementIcon from 'assets/svgs/document.svg';
import ReceivedAmountIcon from 'assets/svgs/ReceivedAmountIcon.svg';
import AppleWalletIcon from 'assets/svgs/apple_wallet.svg';
import SupportIcon from 'assets/svgs/supportIcon.svg';
import PopoverMenuModal from 'components/popover-menu-modal';
import useUser from '@app/store/user';
import { EmptyListPlaceholder } from '@app/wallet/components/EmptyListPlaceholder/EmptyListPlaceholder';
import type { CardItem, Transaction, CardStatus } from '../../hooks/type';
import { useBlockUnblockCard } from '../../hooks/useBlockUnBlockCard';
import { useUnifiedTransactions } from '../../hooks/useUnifiedTransaction';
import BankCard from './BankCard';
import BankCardsTabSkeleton from './BankCardsTabSkeleton';
import { useWalletBalances } from 'services/wallet/get-wallet-balances';
import { useAppToast } from '@app/wallet/common/components/AppToast/useAppToast';


interface CardActionButtonProps {
  icon: React.ReactNode;
  label: string;
  onPress: () => void;
  disabled?: boolean;
}

const CardActionButton: FC<CardActionButtonProps> = ({
  icon,
  label,
  onPress,
  disabled = false
}) => {
  const { colors } = useAppTheme();
  return (
    <AppTouchable
      onPress={onPress}
      alignItems="center"
      paddingHorizontal={15}
      paddingBottom={4}
      disabled={disabled}
      opacity={disabled ? 0.5 : 1}
    >
      <AppView
        alignItems="center"
        justifyContent="center"
        marginBottom={4}
      >
        {icon}
      </AppView>
      <AppText textStyle="regular_12_18" color={disabled ? colors.inputItemColor : colors.inputLabelColor} style={{ lineHeight: 20 }}>
        {label}
      </AppText>
    </AppTouchable>
  );
};

const TransactionItem: FC<{ item: Transaction }> = ({ item }) => {
  const { colors } = useAppTheme();

  return (
    <AppView
      flexDirection="row"
      alignItems="center"
      paddingVertical={12}
      borderBottomWidth={1}
      borderBottomColor={colors.inputBorderColor}
    >
      <AppView
        width={40}
        height={40}
        borderRadius={20}
        backgroundColor={colors.primaryLightColor}
        borderWidth={1}
        borderColor={colors.inputBorderColor}
        alignItems="center"
        justifyContent="center"
        marginRight={12}
      >
        <ReceivedAmountIcon width={18} height={18} />
      </AppView>
      <AppView flex={1}>
        <AppText textStyle="medium_14_20">{item.type || 'Transaction'}</AppText>
        <AppText textStyle="regular_12_18" color={colors.inputLabelColor}>
          {item.from ? `From ${item.from}` : ''}
        </AppText>
      </AppView>
      <AppText
        textStyle="medium_14_20"
        // color={item.isPositive ? colors.positiveStatus : colors.negativeStatus}
        color={colors.positiveStatus}
      >
        {item.isPositive ? '+' : '-'}
        {formatNumber(item.amount, 'currency', 0, 0)} {item.currency}
      </AppText>
    </AppView>
  );
};

export function BankCardsTab() {

  const { colors } = useAppTheme();
  const navigation = useNavigation<NavigationProp<WalletParamList>>();
  const [hideDetails, setHideDetails] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [settingsPopupVisible, setSettingsPopupVisible] = useState(false);

  const [optimisticStatus, setOptimisticStatus] = useState<CardStatus | undefined>(undefined);
  const [isCardUpdating, setIsCardUpdating] = useState(false);
  // TODO: Replace with new cards API
  const { data: cardsResp, isLoading: isCardsLoading, refetch } = { data: { cards: [] }, isLoading: false, refetch: () => {} };
  const user = useUser(state => state.user);
  const { showSuccess, showError } = useAppToast();
  const { blockCard, unblockCard } = useBlockUnblockCard();
  const {
    data: txPages,
    isLoading: isTxLoading,
    fetchNextPage: fetchNextTxPage,
    hasNextPage: hasNextTxPage,
    isFetchingNextPage
  } = useUnifiedTransactions();

  const cards = useMemo<CardItem[]>(() => {
    try {
      return Array.isArray(cardsResp?.cards) ? (cardsResp.cards as CardItem[]) : [];
    } catch {
      return [];
    }
  }, [cardsResp?.cards]);

  const firstCard: CardItem | undefined = cards?.[0];
  const cardStatus: CardStatus | undefined = optimisticStatus ?? firstCard?.status;
  // Make frozen / blocked card appear more dim
  // Dim the card when blocked/frozen
  const cardOpacity = cardStatus
    ? cardStatus === 'ACTIVE'
      ? 1
      : 0.65
    : 1;

  const { data: unifiedBalanceData, isLoading: isLoadingBalances } = useWalletBalances();
  const totalBalance = useMemo(() => Number(unifiedBalanceData?.total_portfolio_usd ?? 0),
    [unifiedBalanceData?.total_portfolio_usd]
  );

  // Masked card number from firstCard (PCI compliant - only last 4 digits)
  const displayedCardNumber = useMemo(() => {
    if (firstCard?.last4) {
      return `**** **** **** ${firstCard.last4}`;
    }
    if (firstCard?.maskedCardNumber) {
      return firstCard.maskedCardNumber;
    }
    return '';
  }, [firstCard?.last4, firstCard?.maskedCardNumber]);

  // Use expiry date from firstCard (not from Striga)
  const displayedExpiry = useMemo(() => {
    if (firstCard?.expiryMonth && firstCard?.expiryYear) {
      return `${String(firstCard.expiryMonth).padStart(2, '0')}/${String(firstCard.expiryYear).slice(-2)}`;
    }
    return firstCard?.expiryData || '';
  }, [firstCard?.expiryMonth, firstCard?.expiryYear, firstCard?.expiryData]);

  useEffect(() => {
    if (firstCard?.status) {
      setOptimisticStatus(firstCard.status as CardStatus);
    }
  }, [firstCard?.status]);

  const handleFreeze = useCallback(async () => {
    const targetId = firstCard?.strigaCardId || firstCard?.id;
    if (!targetId || isCardUpdating) return;
    const currentStatus = cardStatus ?? 'ACTIVE';
    const isActive = currentStatus === 'ACTIVE';
    const nextStatus: CardStatus = isActive ? 'BLOCKED' : 'ACTIVE';

    // Optimistic status update
    setOptimisticStatus(nextStatus);
    setIsCardUpdating(true);

    try {
      if (isActive) {
        await blockCard.mutateAsync(targetId);
        showSuccess('Card blocked successfully');

      } else {
        await unblockCard.mutateAsync(targetId);
        showSuccess('Card unblocked successfully');
      }
      // Refetch to sync with backend
      await refetch();
    } catch (error) {
      console.error('Error updating card status:', error);
      setOptimisticStatus(currentStatus);
    } finally {
      setIsCardUpdating(false);
    }
  }, [firstCard?.id, cardStatus, blockCard, unblockCard, refetch, isCardUpdating]);

  const handleStatement = useCallback(() => {
    // TODO: Navigate to statement screen
    console.log('Statement pressed');
  }, []);

  const handleAddToAppleWallet = useCallback(() => {
    // TODO: Add card to Apple Wallet
    console.log('Add to Apple Wallet pressed');
  }, []);

  const handleSupport = useCallback(() => {
    // TODO: Navigate to support screen
    console.log('Support pressed');
  }, []);

  const handleSettings = useCallback(() => {
    setSettingsPopupVisible(true);
  }, []);

  const settingsMenuItems = useMemo(() => [
    {
      icon: <StatementIcon width={20} height={20} color="#FFFFFF" />,
      text: 'Statement',
      textColor: '#FFFFFF',
      onPress: handleStatement
    },
    {
      icon: <AppleWalletIcon width={20} height={20} color="#FFFFFF" />,
      text: 'Add to Apple Wallet',
      textColor: '#FFFFFF',
      onPress: handleAddToAppleWallet
    },
    {
      icon: <SupportIcon width={20} height={20} color="#FFFFFF" />,
      text: 'Support',
      textColor: '#FFFFFF',
      onPress: handleSupport
    }
  ], [handleStatement, handleAddToAppleWallet, handleSupport]);

  const txList = useMemo(() => {
    const pages = txPages?.pages ?? [];
    const flat = pages.flatMap(p => {
      const arr = (p as any)?.data?.transactions ?? (p as any)?.transactions ?? [];
      return Array.isArray(arr) ? arr : [];
    });
    return flat as any[];
  }, [txPages?.pages]);

  const filteredTransactions = useMemo(() => {
    if (!searchQuery) {
      return txList;
    }
    return txList.filter(t => {
      const type = String(t?.transaction_type ?? t?.tx_type ?? t?.type ?? '').toLowerCase();
      const fromValue = t?.metadata?.bank_account?.label ?? t?.from ?? '';
      const from = typeof fromValue === 'string' ? fromValue : String(fromValue || '');
      return (
        type.includes(searchQuery.toLowerCase()) ||
        from.toLowerCase().includes(searchQuery.toLowerCase())
      );
    });
  }, [searchQuery, txList]);

  // Convert transactions to flat list with date for each transaction
  const transactionListWithDates = useMemo(() => {
    return filteredTransactions
      .map(t => {
        const dateStr = t?.created_at ?? t?.date ?? t?.created ?? '';
        let formattedDate = '';

        if (dateStr) {
          try {
            const date = dayjs(dateStr);
            formattedDate = date.format('DD.MM.YYYY');
          } catch (e) {
            // Skip invalid dates
          }
        }

        return {
          type: 'transaction' as const,
          transaction: t,
          date: formattedDate
        };
      })
      .sort((a, b) => {
        // Sort by date descending (newest first)
        if (!a.date || !b.date) return 0;
        return dayjs(b.date, 'DD.MM.YYYY').valueOf() - dayjs(a.date, 'DD.MM.YYYY').valueOf();
      });
  }, [filteredTransactions]);

  // Show skeleton while loading (only on initial load, not on refetch)
  // This check is AFTER all hooks to follow Rules of Hooks
  const shouldShowSkeleton = useMemo(() => {
    return (
      (isCardsLoading && !cardsResp) ||
      (isLoadingBalances && !unifiedBalanceData) ||
      (isTxLoading && !txPages)
    );
  }, [isCardsLoading, cardsResp, isLoadingBalances, unifiedBalanceData, isTxLoading, txPages]);

  if (shouldShowSkeleton) {
    return (
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: 30 }}
        showsVerticalScrollIndicator={false}
      >
        <BankCardsTabSkeleton />
      </ScrollView>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{ paddingBottom: 30 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Balance Section */}
      <AppView alignItems="center" marginTop={20} marginBottom={20}>
        <AppText textStyle="regular_12_18" color={colors.inputLabelColor}>
          Balance
        </AppText>
        <AppText textStyle="medium_26_32" marginTop={4}>
          {formatNumber(totalBalance, 'currency', 2, 2)}
        </AppText>
      </AppView>

      {/* Card Section - Striga card always mounted (to avoid refetch), overlay local card when hideDetails */}
      <AppView
        marginBottom={24}
        alignSelf="center"
        style={{
          opacity: cardOpacity,
        }}
      >
          {firstCard ? (
            <BankCard
              cardNumber={displayedCardNumber}
              expiryDate={displayedExpiry}
              cvv={firstCard?.cvv || ''}
              isVirtual={firstCard?.type === 'VIRTUAL'}
              hideDetails={hideDetails}
              userName={user?.username || user?.nickname || 'Card Holder'}
              width={CARD_WIDTH}
              height={CARD_HEIGHT}
            />
          ) : (
            // Placeholder card when no card exists
            <BankCard
              cardNumber=""
              expiryDate=""
              cvv=""
              isVirtual={true}
              hideDetails={true}
              userName={user?.username || user?.nickname || 'Card Holder'}
              width={CARD_WIDTH}
              height={CARD_HEIGHT}
            />
          )}
      </AppView>
      {/* Hidden Striga WebView to fetch CVV only (PCI compliant - full PAN not accessible) */}
      {/* Action Buttons */}
      {firstCard && (
        <AppView
          flexDirection="row"
          justifyContent="center"
          marginBottom={24}
          gap={20}
        >
          <CardActionButton
            key={`hide-details-${hideDetails}`}
            icon={
              <AppIcon
                name={hideDetails ? 'CrossEye' : 'NotCrossEye'}
                color={colors.white}
                height={20}
                width={20}
              />
            }
            label={hideDetails ? 'Show details' : 'Hide details'}
            onPress={() => setHideDetails(h => !h)}
          />
          <CardActionButton
            key={`freeze-${cardStatus}`}
            icon={
              <FreezeIcon
                width={20}
                height={20}
                color={cardStatus === 'ACTIVE' ? colors.white : colors.buttonPrimary}
              />
            }
            label={cardStatus === 'ACTIVE' ? 'Freeze' : 'Unfreeze'}
            onPress={handleFreeze}
          />
          <CardActionButton
            icon={
              <SettingIcon width={20} height={20} color={colors.white} />
            }
            label="Settings"
            onPress={handleSettings}
          />

        </AppView>
      )}
      {/* Empty state when there is no card after loading */}
      {!isCardsLoading && !firstCard && (
        <EmptyListPlaceholder
          title={'Ah, the thrill of a new card.\nPlease continue to activate your.\nAlemX card, for only $10.'}
          // onPressActivateWallet={() => {
          //   navigation.navigate(WalletRoute.CreateCard);
          // }}
        // placeholderButtonTitle="ACTIVATE MY CARD"
        // hideIcon
        />
      )}
      {/* Search Transactions + History (only when a card exists) */}
      {firstCard && (
        <>
          <AppView marginBottom={16}>
            <AppInput
              placeholder="Search transactions"
              value={searchQuery}
              onChangeText={setSearchQuery}
              rightContent={
                !searchQuery && (
                  <AppIcon name="Search" color={colors.inputLabelColor} />
                )
              }
              withClear={!!searchQuery}
            />
          </AppView>

          <AppView>
            <AppText
              textStyle="regular_12_18"
              color={colors.inputLabelColor}
              marginBottom={12}
            >
              Transaction history
            </AppText>

            <FlatList
              data={transactionListWithDates}
              keyExtractor={(item: any, index: number) => {
                const txId = item.transaction?.id ?? item.transaction?.transaction_id ?? item.transaction?.tx_id;
                const date = item.date ?? '';
                // Create unique key combining transaction ID, date, and index
                return txId ? `tx-${txId}-${date}-${index}` : `tx-${date}-${index}-${Math.random()}`;
              }}
              renderItem={({ item }: { item: any }) => {
                const tx = item.transaction;
                const transactionType = tx?.transaction_type ?? tx?.tx_type ?? tx?.type ?? 'Transaction';
                const isDeposit = transactionType === 'deposit' || transactionType === 'transfer_received';
                const isWithdrawal = transactionType === 'withdrawal' || transactionType === 'transfer_sent';
                const amount = Number(tx?.amount ?? 0);

                // Safely convert 'from' field to string (handle object case)
                const fromValue = tx?.metadata?.bank_account?.label ?? tx?.from ?? tx?.description ?? '';
                const from = typeof fromValue === 'string' ? fromValue : String(fromValue || '');

                const mappedItem = {
                  id: tx?.id ?? String(Math.random()),
                  type: transactionType,
                  from: from,
                  amount: isWithdrawal ? Math.abs(amount) : amount,
                  currency: tx?.currency ?? tx?.asset_symbol ?? 'USD',
                  date: tx?.created_at ?? tx?.date ?? tx?.created ?? '',
                  isPositive: isDeposit || (!isWithdrawal && amount >= 0)
                };

                return (
                  <AppView>
                    {/* Date header above each transaction */}
                    <AppView marginTop={16} marginBottom={8}>
                      <AppText
                        textStyle="regular_12_18"
                        color={colors.inputLabelColor}
                      >
                        {item.date}
                      </AppText>
                    </AppView>
                    {/* Transaction item */}
                    <TransactionItem item={mappedItem} />
                  </AppView>
                );
              }}
              onEndReached={() => {
                if (hasNextTxPage && !isFetchingNextPage && !isTxLoading) {
                  fetchNextTxPage();
                }
              }}
              onEndReachedThreshold={0.5}
              ListEmptyComponent={
                isTxLoading ? (
                  <AppView
                    alignItems="center"
                    justifyContent="center"
                    paddingVertical={40}
                  >
                    <AppText
                      color={colors.inputLabelColor}
                      textStyle="regular_14_20"
                    >
                      Loading transactions...
                    </AppText>
                  </AppView>
                ) : (
                  <AppView
                    alignItems="center"
                    justifyContent="center"
                    paddingVertical={40}
                  >
                    <AppText
                      color={colors.inputLabelColor}
                      textStyle="regular_14_20"
                    >
                      No transactions found
                    </AppText>
                  </AppView>
                )
              }
              ListFooterComponent={
                isFetchingNextPage ? (
                  <AppView
                    alignItems="center"
                    justifyContent="center"
                    paddingVertical={20}
                  >
                    <AppText
                      color={colors.inputLabelColor}
                      textStyle="regular_14_20"
                    >
                      Loading more...
                    </AppText>
                  </AppView>
                ) : null
              }
            />
          </AppView>
        </>
      )}

      {/* Settings Popup Menu */}
      <PopoverMenuModal
        visible={settingsPopupVisible}
        onClose={() => setSettingsPopupVisible(false)}
        items={settingsMenuItems}
        minWidth={260}
        anchor={{ top: 220, left: 60, right: 60 }}
        backgroundColor="#3D3D47"
      />

  {/* Hidden WebView for Striga SDK removed */}
    </ScrollView>
  );
}