import React, {
  forwardRef,
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react';
import { View, Text, TouchableOpacity, TextInput, StyleSheet, Animated, Image, Alert, Keyboard } from 'react-native';
import USDTIcon from 'assets/svgs/USDTIcon.svg';
import BitCoinIcon from 'assets/svgs/BitCoinIcon.svg';
import DollarIcon from 'assets/svgs/dollarIcon.svg';
import UsdcImage from 'assets/images/Usdc.png';
import type { ForwardedRef } from 'react';
import { BottomSheetBackdropProps, BottomSheetModal, BottomSheetScrollView, BottomSheetTextInput } from '@gorhom/bottom-sheet';
import { useUnifiedBalance } from 'services/wallet/get-unified-balance';
import { useNavigation } from '@react-navigation/native';
import ThankYouSheet from 'components/posts-donates/ThankYoModal';
import { useMakeTransfer } from 'services/user/make-transfer';
import { showErrorToast } from 'lib/utils/toast';
import { CryptoCurrency, type AssetBalance } from 'types/services/wallet';
import { ComingSoonText } from 'components/commingSoonText';
import LinearGradient from 'react-native-linear-gradient';
import { COLORS } from 'lib/colors';
import { useCreateCrossmintP2PTransfer, useCrossmintBalances } from 'wallet/useCrossmintWalletApi';
import { useWallet, useWalletEmailSigner } from '@crossmint/client-sdk-react-native-ui';
import Toast from 'react-native-toast-message';
import { LoadingModal } from 'wallet/modals/LoadingModal/LoadingModal';
import SheetBackrop from 'components/bottom-sheets/sheet-backdrop';
import CloseSvg from 'assets/svgs/close.svg';

const MAX_INTEGER_DIGITS = 6;
const MAX_FRACTION_DIGITS = 4;
const QUICK_AMOUNTS = [5, 10, 25];
const REOPEN_DELAY_MS = 200;
const NAVIGATION_DELAY_MS = 220;

interface DonateSheetProps {
  recipientName?: string;
  recipientUserId?: string;
  recipientImage?: string | null;
  showComingSoon?: boolean;
  onDismiss?: () => void;
}

function DonateSheetComponent(
  { recipientName = 'User', recipientUserId, recipientImage, showComingSoon = false, onDismiss }: DonateSheetProps,
  ref: ForwardedRef<any>
) {
  const [isLoading, setIsLoading] = useState(false);
  const { data: unifiedBalanceData, isLoading: isLoadingUnifiedBalance } = useUnifiedBalance();
  const thankYouRef = useRef<any>(null);
  const transferMutation = useMakeTransfer();
  const navigation = useNavigation<any>();
  const { needsAuth, sendEmailWithOtp, verifyOtp, reject, } = useWalletEmailSigner();
  const { wallet } = useWallet();
  const { data, refetch } = useCrossmintBalances();
  const { mutateAsync: createP2PTransfer, isPending } = useCreateCrossmintP2PTransfer();

  console.log('needsAuth========_______', needsAuth)

  console.log('data____', data.balances[0].symbol)

  const initialSymbol = data.balances[0].symbol;

  // Animation values for coming soon
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  console.log('isLoadingUnifiedBalance', isLoadingUnifiedBalance, unifiedBalanceData);

  const [amount, setAmount] = useState<string>('');
  console.log('amount', amount);
  const [isInputFocused, setIsInputFocused] = useState<boolean>(false);
  const [shouldCloseAfterThankYou, setShouldCloseAfterThankYou] = useState<boolean>(false);

  const navigationDelayRef = useRef<NodeJS.Timeout | null>(null);
  const reopenDelayRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    refetch();
  }, [refetch]);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => <SheetBackrop {...props} />,
    []
  );

  // `max` button disabled state is computed later using numeric values

  // rely on app-level WalletSetup to handle needsAuth/OTP flow

  // OTP handled globally by WalletSetup; no local modal here

  // Coming soon animations
  useEffect(() => {
    if (showComingSoon) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 20,
          friction: 7,
          useNativeDriver: true,
        }),
      ]).start();

      // Pulse animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.15,
            duration: 1200,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1200,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }
  }, [showComingSoon, fadeAnim, scaleAnim, pulseAnim]);

  const resetDonateState = useCallback(() => {
    setAmount('');
    setIsInputFocused(false);
    setShouldCloseAfterThankYou(false);
  }, []);

  const clearDelayedActions = useCallback(() => {
    if (navigationDelayRef.current) {
      clearTimeout(navigationDelayRef.current);
      navigationDelayRef.current = null;
    }
    if (reopenDelayRef.current) {
      clearTimeout(reopenDelayRef.current);
      reopenDelayRef.current = null;
    }
  }, []);

  const dismissDonateModal = useCallback(() => {
    resetDonateState();
    clearDelayedActions();
    if (ref && typeof ref !== 'function') {
      (ref as any)?.current?.dismiss?.();
    }
  }, [clearDelayedActions, ref, resetDonateState]);

  const presentDonateModal = useCallback(() => {
    if (ref && typeof ref !== 'function') {
      (ref as any)?.current?.present?.();
    }
  }, [ref]);

  useEffect(
    () => () => {
      clearDelayedActions();
      thankYouRef.current?.dismiss?.();
    },
    [clearDelayedActions]
  );

  const scheduleReopenModal = useCallback(() => {
    clearDelayedActions();
    reopenDelayRef.current = setTimeout(() => {
      presentDonateModal();
    }, REOPEN_DELAY_MS);
  }, [clearDelayedActions, presentDonateModal]);

  const sanitizeAndClampAmount = useCallback((raw: string): string => {
    let value = raw.replace(/[^0-9.]/g, '');

    const firstDot = value.indexOf('.');
    if (firstDot !== -1) {
      value = value.slice(0, firstDot + 1) + value.slice(firstDot + 1).replace(/\./g, '');
    }

    const hadDot = firstDot !== -1;
    const [intCandidate, fracRaw = ''] = value.split('.');
    const intPartRaw = intCandidate ?? '';

    const intPart = intPartRaw.slice(0, MAX_INTEGER_DIGITS);
    const fracPart = fracRaw.slice(0, MAX_FRACTION_DIGITS);

    return hadDot ? `${intPart}.${fracPart}` : intPart;
  }, []);

  const handleAmountChange = useCallback(
    (text: string) => {
      setAmount(sanitizeAndClampAmount(text));
    },
    [sanitizeAndClampAmount]
  );

  const addQuick = useCallback(
    (value: number) => {
      setAmount(prev => {
        const current = parseFloat(prev || '0');
        const next = current + value;
        const fixed = next.toFixed(MAX_FRACTION_DIGITS);
        const trimmed = fixed.replace(/\.0+$/, '').replace(/(\.[0-9]*?)0+$/, '$1');
        return sanitizeAndClampAmount(trimmed);
      });
    },
    [sanitizeAndClampAmount]
  );

  const [selectedCurrency, setSelectedCurrency] = useState<CryptoCurrency>(initialSymbol);
  const balancesByAsset = useMemo(() => unifiedBalanceData?.balancesByAsset as Record<string, AssetBalance> | undefined, [unifiedBalanceData, isLoadingUnifiedBalance]);
  const selectedAsset = useMemo(() => balancesByAsset?.[selectedCurrency], [balancesByAsset, selectedCurrency, isLoadingUnifiedBalance]);

  console.log('Selected asset:', selectedAsset);

  const quickSteps = useMemo(() => QUICK_AMOUNTS, []);

  const setMax = useCallback(() => {
    const raw = selectedAsset?.balance ?? data?.balances?.[0]?.amount ?? '0';
    // Use the raw balance string so the input shows the full available balance
    const normalized = String(raw).replace(/,/g, '');
    setAmount(normalized);
  }, [selectedAsset, data]);
  const displaySymbol = selectedAsset?.assetSymbol || selectedCurrency;
  const unitLabel = displaySymbol === 'SECONDS' ? 'SECONDS' : displaySymbol;

  console.log('displaySymbol', displaySymbol, 'selectedCurrency', selectedCurrency, 'selectedAsset', selectedAsset);

  const formattedBalance = useMemo(() => {
    const raw = selectedAsset?.balance;
    const parsed = Number.parseFloat(raw ?? '0');
    if (!Number.isFinite(parsed)) return '0.0000';
    return parsed.toFixed(4);
  }, [selectedAsset?.balance]);

  const parsedAmount = useMemo(() => {
    const numeric = Number.parseFloat(amount);
    return Number.isFinite(numeric) ? numeric : 0;
  }, [amount]);
  const hasPositiveAmount = parsedAmount > 0;
  // numeric available balance: prefer selected asset balance, fallback to crossmint balances
  const availableBalance = useMemo(() => {
    const val = selectedAsset?.balance ?? data?.balances?.[0]?.amount ?? '0';
    const n = Number.parseFloat(String(val));
    return Number.isFinite(n) ? n : 0;
  }, [selectedAsset, data]);

  const exceedsBalance = parsedAmount > availableBalance;

  const pricePerTokenInUsdt = useMemo(() => {
    const bal = parseFloat(selectedAsset?.balance || '0');
    const balUsd = parseFloat(selectedAsset?.balanceUsd || '0');
    if (!bal || !balUsd) return null;
    const price = balUsd / bal;
    if (!isFinite(price)) return null;
    return price;
  }, [selectedAsset]);

  const openChooseToken = useCallback(() => {
    dismissDonateModal();
    clearDelayedActions();

    navigationDelayRef.current = setTimeout(() => {
      navigation.navigate('ChooseToken', {
        selectedSymbol: selectedCurrency,
        onSelect: (symbol: CryptoCurrency) => {
          setSelectedCurrency(symbol);
          scheduleReopenModal();
        },
        onCancel: scheduleReopenModal
      });
    }, NAVIGATION_DELAY_MS);
  }, [
    clearDelayedActions,
    dismissDonateModal,
    navigation,
    scheduleReopenModal,
    selectedCurrency
  ]);

  const handleSend = useCallback(async () => {
    if (isLoading) return;
    setIsLoading(true);

    try {
      console.log(
        'Sending amount:',
        amount,
        'to recipient:',
        recipientUserId,
        selectedAsset?.assetId
      );

      const amt = parseFloat(amount);

      if (!recipientUserId) {
        Toast.show({
          type: 'error',
          text1: 'Receiver not specified',
          position: 'top',
        });
        return;
      }

      if (!displaySymbol) {
        Toast.show({
          type: 'error',
          text1: 'Selected Currency is not valid',
          position: 'top',
        });
        return;
      }

      if (!amt || amt <= 0) {
        Toast.show({
          type: 'error',
          text1: 'Invalid amount',
          position: 'top',
        });
        return;
      }

      const transferPayload = {
        receiverUserId: String(recipientUserId),
        asset: String(displaySymbol),
        amount: String(amt),
      };

      console.log('Transfer payload:', transferPayload);

      const response = await createP2PTransfer(transferPayload);

      console.log('response_______', response);

      if (!response?.success || !response?.transferTransaction?.address) {
        Toast.show({
          type: 'error',
          text1: 'Transfer initiation failed',
          position: 'top',
        });
        return;
      }

      if (!wallet) {
        Toast.show({
          type: 'error',
          text1: 'Wallet not available',
          position: 'top',
        });
        return;
      }

      const tx = await wallet.send(
        response.transferTransaction.address,
        displaySymbol,
        String(amt)
      );

      // dismissDonateModal();

      console.log('Transaction success:', tx);
      console.log('Explorer:', tx?.explorerLink);

      Toast.show({
        type: 'success',
        text1: 'Transaction Successful!',
        text2: 'Your money has been sent.',
        position: 'top',
        visibilityTime: 1200,
      });

      setShouldCloseAfterThankYou(true);
      thankYouRef.current?.present?.();

    } catch (error: any) {
      console.log('handleSend error:', error);

      Toast.show({
        type: 'error',
        text1: error?.message || 'Something went wrong',
        position: 'top',
        visibilityTime: 1500,
      });
    } finally {
      setIsLoading(false);
    }
  }, [
    amount,
    recipientUserId,
    selectedAsset,
    wallet,
    createP2PTransfer,
    displaySymbol,
    isLoading,
  ]);

  const renderCurrencyIcon = () => {
    // Prefer Crossmint first-balance symbol if available, otherwise use displaySymbol
    const crossSymbol = data?.balances?.[0]?.symbol;
    const sym = (crossSymbol || displaySymbol || '').toUpperCase();
    if (sym === 'USDT') return <USDTIcon width={28} height={28} />;
    if (sym === 'BTC') return <BitCoinIcon width={28} height={28} />;
    if (sym === 'USDXM' || sym === 'USDC') {
      return <Image source={UsdcImage} style={{ width: 28, height: 28, borderRadius: 14 }} />;
    }
    return (
      <View style={styles.fallbackIcon}>
        <Text style={styles.fallbackIconText}>{(displaySymbol || '').charAt(0)}</Text>
      </View>
    );
  };

  const handleThankYouClose = useCallback(() => {
    if (shouldCloseAfterThankYou) {
      setShouldCloseAfterThankYou(false);
      dismissDonateModal();
    }
  }, [dismissDonateModal, shouldCloseAfterThankYou]);

  const currencyLabel = displaySymbol === 'SECONDS' ? 'Alem Seconds' : displaySymbol;
  const currencyHint = displaySymbol === 'SECONDS' ? 'Open wallet' : 'Change currency';

  useEffect(() => {
    const keyboardHide = Keyboard.addListener('keyboardDidHide', () => {
      if (ref && typeof ref !== 'function') {
        (ref as any)?.current?.snapToIndex?.(0);
      }
    });

    return () => {
      keyboardHide.remove();
    };
  }, [ref]);

  return (
    <BottomSheetModal
      ref={ref}
      index={0}
      snapPoints={["50%"]}
      keyboardBehavior="interactive"
      keyboardBlurBehavior="restore"
      enablePanDownToClose={true}
      android_keyboardInputMode="adjustResize"
      handleComponent={null}
      backgroundStyle={{ backgroundColor: 'rgba(19, 20, 32, 1)' }}
      backdropComponent={renderBackdrop}
      onDismiss={onDismiss}
    >
      <BottomSheetScrollView>

        <LoadingModal visible={isLoading && !needsAuth} message="Sending..." />

        <View style={styles.modalRoot}>
          <>
            <View style={styles.header}>
              <TouchableOpacity
                onPress={dismissDonateModal}
                style={styles.closeButton}
              >
                <CloseSvg width={20} height={20} />
              </TouchableOpacity>
              <Text style={styles.headerTitle}>Donate to {recipientName}</Text>
            </View>

            <View style={styles.amountRow}>

              <BottomSheetTextInput
                value={amount}
                onChangeText={handleAmountChange}
                autoFocus={true}
                selectTextOnFocus={true}
                selectionColor={'#FFFFFF'}
                cursorColor={'#FFFFFF'}
                onFocus={() => setIsInputFocused(true)}
                onBlur={() => setIsInputFocused(false)}
                keyboardType="decimal-pad"
                placeholder="0"
                placeholderTextColor="rgba(255,255,255,0.4)"
                style={styles.amountInput}
              />
              <Text style={styles.amountUnit}>{displaySymbol.toUpperCase()}</Text>
            </View>

            {unitLabel !== 'USDT' && pricePerTokenInUsdt != null && (
              <View style={styles.priceHelper}>
                <Text style={styles.priceHelperText}>
                  {`1 ${unitLabel} ≈ ${pricePerTokenInUsdt.toLocaleString(undefined, { maximumFractionDigits: 2 })} USDT`}
                </Text>
              </View>
            )}

            <View style={styles.quickButtonsRow}>
              {quickSteps.map(amountStep => (
                <TouchableOpacity
                  key={amountStep}
                  onPress={() => addQuick(amountStep)}
                  style={styles.quickButton}
                >
                  <Text style={styles.quickButtonText}>{`+${amountStep}`}</Text>
                </TouchableOpacity>
              ))}
              <TouchableOpacity
                onPress={setMax}
                disabled={parsedAmount >= availableBalance}
                style={[
                  styles.quickButton,
                  parsedAmount >= availableBalance ? { opacity: 0.5 } : undefined,
                ]}
              >
                <Text style={styles.quickButtonText}>Max</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.balanceText}>
              Balance: <Text style={styles.balanceHighlight}>{data.balances[0].amount}</Text> {displaySymbol.toUpperCase()}
            </Text>

            <View style={styles.actionsWrapper}>
              <TouchableOpacity onPress={openChooseToken} style={styles.currencyCard}>
                <View style={styles.currencyInfo}>
                  {renderCurrencyIcon()}
                  <View>
                    <Text style={styles.currencyLabel}>{data.balances[0].symbol.toUpperCase()}</Text>
                    <Text style={styles.currencyHint}>{currencyHint}</Text>
                  </View>
                </View>
                <Text style={styles.chevron}>{'>'}</Text>
              </TouchableOpacity>

              {(() => {
                const canSend = !transferMutation.isPending && hasPositiveAmount && !exceedsBalance;
                return (
                  <TouchableOpacity
                    disabled={!canSend}
                    style={[
                      styles.sendButton,
                      { backgroundColor: canSend ? '#D6334E' : '#FFFFFF0D' }
                    ]}
                    onPress={handleSend}
                  >
                    <Text
                      style={[
                        styles.sendButtonText,
                        { color: canSend ? '#FFFFFF' : '#b6bfbf' }
                      ]}
                    >
                      {`Send${hasPositiveAmount ? ` ${amount} ${displaySymbol.toUpperCase()}` : ''}`}
                    </Text>
                  </TouchableOpacity>
                );
              })()}
            </View>

            <View style={styles.spacer} />
            <ThankYouSheet
              ref={thankYouRef as any}
              recipientName={recipientName}
              recipientImage={recipientImage}
              amount={amount}
              symbol={displaySymbol.toUpperCase()}
              onClose={handleThankYouClose}
              UsdcImage={UsdcImage}
            />
          </>
        </View>
      </BottomSheetScrollView>
    </BottomSheetModal>
  );
}

const DonateSheet = forwardRef<any, DonateSheetProps>(DonateSheetComponent);

export default memo(DonateSheet);

const styles = StyleSheet.create({
  modalRoot: {
    paddingTop: 20,
    backgroundColor: '#131420',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 16
  },
  closeButton: {
    position: 'absolute',
    left: 10,
    top: -6,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2B2C34',

  },
  closeText: {
    color: '#FFFFFF',
    fontSize: 29,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 18
  },
  amountRow: {
    alignItems: 'center',
    marginTop: 12,
    flexDirection: 'row',
    justifyContent: 'center'
  },
  amountInput: {
    color: '#FFFFFF',
    fontSize: 50,
    fontWeight: '600',
    textAlign: 'center',
    backgroundColor: 'transparent'
  },
  amountUnit: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 18,
    marginTop: 16,
    marginLeft: 6
  },
  priceHelper: {
    alignItems: 'center',
    marginTop: 6
  },
  priceHelperText: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 12
  },
  quickButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 16
  },
  quickButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#050505',
    marginHorizontal: 6
  },
  quickButtonText: {
    color: '#FFFFFF'
  },
  balanceText: {
    color: '#cbd0d6',
    marginTop: 18,
    paddingTop: 18,
    paddingLeft: 20
  },
  balanceHighlight: {
    fontWeight: '600'
  },
  actionsWrapper: {
    paddingHorizontal: 16,
    marginTop: 12
  },
  currencyCard: {
    borderRadius: 12,
    backgroundColor: '#1F2230',
    paddingHorizontal: 16,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12
  },
  currencyInfo: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  fallbackIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#2B2C34',
    alignItems: 'center',
    justifyContent: 'center'
  },
  fallbackIconText: {
    color: '#00E396',
    fontWeight: '700'
  },
  currencyLabel: {
    color: '#FFFFFF',
    fontSize: 16,
    marginLeft: 10
  },
  currencyHint: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 12,
    marginLeft: 10
  },
  chevron: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 18
  },
  sendButton: {
    marginTop: 16,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 30,
  },
  sendButtonText: {
    fontWeight: '700'
  },
  spacer: {
    height: 8
  },
  comingSoonWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 30,
  },
  comingSoonCloseButton: {
    position: 'absolute',
    right: 16,
    top: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  comingSoonIconContainer: {
    marginBottom: 20,
  },
  comingSoonIconGradient: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  comingSoonIcon: {
    fontSize: 50,
  },
  comingSoonTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  comingSoonSubtitle: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.secondary,
    marginBottom: 16,
    letterSpacing: 1.5,
  },
  comingSoonDescription: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 22,
    paddingHorizontal: 10,
  },
  comingSoonFeatures: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 30,
  },
  comingSoonFeatureTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1F2230',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    gap: 6,
  },
  comingSoonFeatureIcon: {
    fontSize: 16,
  },
  comingSoonFeatureText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  comingSoonBottomText: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.5)',
    textAlign: 'center',
    fontStyle: 'italic',
    marginTop: 10,
  },
});
