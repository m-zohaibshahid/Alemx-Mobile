import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useForm as useHookForm, useFieldArray } from 'react-hook-form';
import { useChat } from 'hooks/useChat';
import useUser from 'store/user';
import { chatWebSocket } from 'services/chat';
import { showErrorToast, showSuccessToast } from 'lib/utils/toast';
import type { AssetBalance } from 'types/services/wallet';
import { processAssets, type WalletSubView } from '../types';
import { WalletTabContent } from './WalletTabContent';
import { ChooseTokenList } from './ChooseTokenList';
import type { WalletFlowContainerProps } from '../types';
import { useCreateCrossmintP2PTransfer } from 'wallet/useCrossmintWalletApi';
import { useWallet, useWalletEmailSigner, useCrossmintAuth } from '@crossmint/client-sdk-react-native-ui';
import Toast from 'react-native-toast-message';
import { EmailVerificationModal } from '@app/wallet/screens/Wallet/components/EmailVerificationModal/EmailVerificationModal';
import OTPInput from 'components/form/otp-input';


const MAX_INTEGER_DIGITS = 6;
const MAX_FRACTION_DIGITS = 4;

function sanitizeAmount(raw: string): string {
  let value = raw.replace(/[^0-9.]/g, '');
  const firstDot = value.indexOf('.');
  if (firstDot !== -1) {
    value =
      value.slice(0, firstDot + 1) +
      value.slice(firstDot + 1).replace(/\./g, '');
  }
  const hadDot = firstDot !== -1;
  const [intCandidate, fracRaw = ''] = value.split('.');
  const intPart = (intCandidate ?? '').slice(0, MAX_INTEGER_DIGITS);
  const fracPart = fracRaw.slice(0, MAX_FRACTION_DIGITS);
  return hadDot ? `${intPart}.${fracPart}` : intPart;
}

export function WalletFlowContainer({
  onClose,
  chatId,
  onSubViewChange,
  walletSubView,
  setWalletSubView,
  crossmintWalletsData,
  walletBalancesData,
}: WalletFlowContainerProps) {
  const { getChat, addMessage, updateChat } = useChat();
  const user = useUser((s) => s.user);
  const userMail = useUser((state) => state.user?.email);
  const currentUserId = user?.user_id ?? user?.id ?? null;
  const { mutateAsync: createP2PTransfer } = useCreateCrossmintP2PTransfer();
  const { wallet } = useWallet();
  const { needsAuth, sendEmailWithOtp, verifyOtp, reject } = useWalletEmailSigner();
  const { status: authStatus } = useCrossmintAuth();

  const {
    control: otpControl,
    watch: watchOtp,
    setFocus,
    reset: resetOtp,
  } = useHookForm({
    defaultValues: {
      codeArray: Array(9).fill({ code: '' }),
    },
  });

  const { fields: otpFields } = useFieldArray({
    name: 'codeArray',
    control: otpControl,
  });

  const otpValues = watchOtp('codeArray');

  const [selectedWallet, setSelectedWallet] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [showVerifyModal, setShowVerifyModal] = useState(true);
  const [showOtpInput, setShowOtpInput] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);


  const setWalletSubViewAndNotify = useCallback(
    (next: WalletSubView) => {
      onSubViewChange?.(next);
      setWalletSubView(next);
    },
    [onSubViewChange]
  );
  const [amount, setAmount] = useState('0');
  const [selectedSymbol, setSelectedSymbol] = useState<string>('');

  useEffect(() => {
    if (needsAuth) {
      setTimeout(() => {
        setFocus('codeArray.0.code');
      }, 300);
    }
  }, [needsAuth, setFocus]);

  const handleVerify = useCallback(async () => {
    const otpString = (otpValues ?? []).map((i: { code: string }) => i.code).join('');
    if (otpString.length !== 9) {
      Alert.alert('Error', 'Please enter all 9 digits');
      return;
    }
    try {
      setIsVerifyingOtp(true);
      await verifyOtp(otpString);
      Toast.show({
        type: 'success',
        text1: 'OTP Verified Successfully!',
        position: 'top',
        visibilityTime: 1200,
      });
      setShowOtpInput(false);
    } catch (error) {
      console.log('OTP Verification error:', error);
      Toast.show({
        type: 'error',
        text1: 'OTP Verification Failed',
        position: 'top',
        visibilityTime: 1200,
      });
    } finally {
      setIsVerifyingOtp(false);
    }
  }, [otpValues, verifyOtp]);

  const handleSendOtp = useCallback(async () => {
    resetOtp({
      codeArray: Array(9).fill({ code: '' }),
    });
    try {
      await sendEmailWithOtp();
      setShowOtpInput(true);
      Toast.show({
        type: 'success',
        text1: 'OTP sent successfully!',
        position: 'top',
        visibilityTime: 1200,
      });
    } catch (error) {
      console.log('Error sending OTP:', error);
      Toast.show({
        type: 'error',
        text1: 'Failed to send OTP. Please try again.',
        position: 'top',
        visibilityTime: 1200,
      });
    }
  }, [resetOtp, sendEmailWithOtp]);

  // When Crossmint wallets and balance data are available, pick the active wallet
  // and update the selected token symbol based on the balances response.
  useEffect(() => {
    if (!crossmintWalletsData?.wallets?.length || !walletBalancesData) {
      return;
    }

    // Match wallet by id / address between the two responses
    const activeWalletId =
      // some APIs may return walletId, others walletAddress
      (walletBalancesData as any).walletId ??
      (walletBalancesData as any).walletAddress;

    const wallets = crossmintWalletsData.wallets;
    if (!activeWalletId && !wallets.length) {
      return;
    }

    const matched =
      (activeWalletId
        ? wallets.find(
          (w: { walletId?: string; onChainAddress?: string }) =>
            w.walletId === activeWalletId ||
            w.onChainAddress === activeWalletId
        )
        : undefined) || wallets[0];

    setSelectedWallet(matched);
  }, [crossmintWalletsData, walletBalancesData]);

  /**
   * Normalize balances response (array or record) into a list of entries.
   * Crossmint sample:
   * balances: [{ symbol, name, decimals, amount, rawAmount, chains: [...] }]
   */

  console.log('🔵 [WalletFlowContainer] walletBalancesData:', walletBalancesData, 'crossmintWalletsData:', crossmintWalletsData);
  const crossmintBalances = useMemo(() => {
    const raw = walletBalancesData?.balances as any;
    if (!raw) return [] as any[];

    if (Array.isArray(raw)) {
      return raw as any[];
    }

    return Object.values(raw) as any[];
  }, [walletBalancesData]);

  /**
   * Convert Crossmint balances into the internal AssetBalance map
   * used by the media picker wallet UI.
   */

  const balancesByAsset = useMemo(() => {
    if (!crossmintBalances.length) return undefined;

    const map: Record<string, AssetBalance> = {};

    crossmintBalances.forEach((b: any, index: number) => {
      if (!b) return;
      const rawSymbol = typeof b.symbol === 'string' ? b.symbol : '';
      const symbol = rawSymbol ? rawSymbol.toUpperCase() : `ASSET_${index}`;
      console.log('🔵 [WalletFlowContainer] symbol:', symbol);
      const cleanName = symbol;

      const amount =
        typeof b.amount === 'string' || typeof b.amount === 'number'
          ? String(b.amount)
          : '0';

      const assetExternalId = symbol;

      const asset: AssetBalance = {
        assetExternalId,
        assetId: index + 1,
        decimals:
          typeof b.decimals === 'number'
            ? b.decimals
            : typeof b.decimals === 'string'
              ? Number(b.decimals) || 0
              : 0,
        balance: amount,
        assetName: cleanName,
        assetSymbol: symbol,
        balanceUsd: '0',
      };

      map[assetExternalId] = asset;
    });

    return map;
  }, [crossmintBalances]);



  // Ensure we always have a valid selected symbol that exists in balancesByAsset
  useEffect(() => {
    if (!balancesByAsset) return;

    const symbols = Object.keys(balancesByAsset);
    if (!symbols.length) return;

    // If nothing is selected yet or current symbol no longer exists, pick the first
    if (!selectedSymbol || !balancesByAsset[selectedSymbol]) {
      setSelectedSymbol(symbols[0]);
    }
  }, [balancesByAsset, selectedSymbol]);

  const selectedAsset = useMemo(
    () => (selectedSymbol ? balancesByAsset?.[selectedSymbol] : undefined),
    [balancesByAsset, selectedSymbol]
  );
  const assets = useMemo(
    () => processAssets(balancesByAsset),
    [balancesByAsset]
  );

  const recipientUserId = useMemo(() => {
    if (!chatId || !currentUserId) return null;
    const chat = getChat(chatId);
    if (!chat) return null;
    if (chat.isGroup) {
      return null;
    }
    return chat.otherUserId;
  }, [chatId, currentUserId, getChat]);

  const handleAmountChange = useCallback((text: string) => {
    setAmount(sanitizeAmount(text));
  }, []);

  const addQuick = useCallback((value: number) => {
    setAmount((prev) => {
      const current = parseFloat(prev || '0');
      const next = current + value;
      const fixed = next.toFixed(MAX_FRACTION_DIGITS);
      const trimmed = fixed
        .replace(/\.0+$/, '')
        .replace(/(\.[0-9]*?)0+$/, '$1');
      return sanitizeAmount(trimmed);
    });
  }, []);

  const setMax = useCallback(() => {
    const balance = Number.parseFloat(selectedAsset?.balance ?? '0').toFixed(
      MAX_FRACTION_DIGITS
    );
    setAmount(String(parseFloat(balance)));
  }, [selectedAsset]);

  const handleChooseToken = useCallback(() => {
    setWalletSubViewAndNotify('chooseToken');
  }, [setWalletSubViewAndNotify]);

  const handleTokenSelect = useCallback((assetExternalId: string) => {
    setSelectedSymbol(assetExternalId);
    setWalletSubViewAndNotify('main');
  }, [setWalletSubViewAndNotify]);

  const handleSend = useCallback(async () => {
    if (authStatus === 'logged-out') {
      setShowVerifyModal(true);
      Toast.show({
        type: 'info',
        text1: 'Verify your email to send money',
        position: 'top',
        visibilityTime: 2000,
      });
      return;
    }
    if (needsAuth) {
      return;
    }
    const amt = parseFloat(amount);
    if (!recipientUserId) {
      showErrorToast('Recipient not available');
      return;
    }
    if (!selectedAsset) {
      showErrorToast('Selected currency is not valid');
      return;
    }
    if(!wallet){
      Toast.show({
        type: 'error',
        text1: 'Wallet not found!',
        text2: 'Please try again.',
        position: 'top',
        visibilityTime: 1200,
      });
      return;
    }
    setIsLoading(true);
    try {

      const transferPayload = {
        receiverUserId: String(recipientUserId),
        asset: selectedSymbol.toLowerCase(),
        amount: String(amt),
      };
      const response = await createP2PTransfer(transferPayload);
      if (response?.success && response?.transferTransaction?.address ) {
        const txResponse = await wallet?.send(
          response?.transferTransaction?.address,
          selectedSymbol.toLowerCase() ?? 'usdxm',
          amount,
        );
        if (txResponse) {
          console.log('Transaction success from media-picker wallet flow');
          Toast.show({
            type: 'success',
            text1: 'Transaction Successful!',
            text2: 'Your money has been sent.',
            position: 'top',
            visibilityTime: 1200,
          });

          const txId =
            (txResponse as any)?.transactionId ||
            (txResponse as any)?.transaction?.transactionId ||
            (txResponse as any)?.transaction_id ||
            (txResponse as any)?.transaction?.id;

          const assetSymbol = (selectedAsset.assetSymbol || selectedSymbol || '').toUpperCase();
          const contentText = `You've sent ${amount} ${assetSymbol}`;

          if (chatId && txId && currentUserId) {
            const tempId = `temp-tx-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
            const now = Date.now();
            const pendingMessage = {
              id: tempId,
              chatId,
              senderId: currentUserId,
              senderName: user?.name ?? user?.username ?? 'You',
              senderAvatar: user?.avatar,
              content: contentText,
              type: 'transaction' as const,
              timestamp: now,
              isRead: false,
              isSent: true,
              isEdited: false,
              isDeleted: false,
              status: 'PENDING' as const,
              metadata: { transaction: { amount: String(amt), asset: assetSymbol } },
              reactions: [],
              readReceipts: [],
              isPinnedForMe: false,
              isPinnedForEveryone: false,
              pinnedAt: null,
            };
            addMessage(pendingMessage);
            const chat = getChat(chatId);
            if (chat) {
              updateChat(chatId, {
                lastMessage: contentText,
                lastMessageId: tempId,
                lastMessageTime: now,
                lastMessageSenderId: currentUserId,
                lastMessageStatus: 'PENDING',
                updatedAt: now,
              });
            }
            await chatWebSocket.sendMessage(chatId, {
              messageType: 'TRANSACTION',
              content: contentText,
              transactionId: txId,
              amount: String(amt),
              asset: assetSymbol,
              receiverUserId: String(recipientUserId),
            });
          }
          setIsLoading(false)
          setAmount('');
          onClose();
        }
      }else{
        Toast.show({
          type: 'error',
          text1: 'Transfer Failed!',
          text2: 'Please try again.',
          position: 'top',
          visibilityTime: 1200,
        });
      }
    } catch (error) {
      console.log(error);

      if (error) {
        Toast.show({
          type: 'error',
          text1: 'Receiver Wallet Not Found!',
          position: 'top',
          visibilityTime: 1700,
        });
        return;
      };
    } finally {
      setIsLoading(false)
      setAmount('');
    }
  }, [
    authStatus,
    needsAuth,
    amount,
    recipientUserId,
    selectedAsset,
    selectedSymbol,
    wallet,
    createP2PTransfer,
    onClose,
    currentUserId,
    user?.username,
    user?.name,
    user?.avatar,
    chatId,
    getChat,
    addMessage,
    updateChat,
  ]);

  const shouldShowEmailVerification =
    authStatus === 'logged-out' &&
    (user?.email ?? '').trim() !== '' &&
    showVerifyModal;

  return (
    <>
      {shouldShowEmailVerification && (
        <EmailVerificationModal
          email={user?.email ?? ''}
          visible={shouldShowEmailVerification}
          onClose={() => setShowVerifyModal(false)}
          onVerified={() => setShowVerifyModal(false)}
        />
      )}
      {needsAuth && (
        <Modal transparent animationType="slide">
          <View style={needsAuthOtpStyles.modalOverlay}>
            <View style={needsAuthOtpStyles.modalContent}>
              <View style={needsAuthOtpStyles.header}>
                <Text style={needsAuthOtpStyles.title}>
                  {showOtpInput
                    ? 'Verify Your Email'
                    : 'Email Verification'}
                </Text>
                <Text style={needsAuthOtpStyles.subtitle}>
                  {showOtpInput ? (
                    `Enter the 9-digit verification code sent to ${userMail || 'your email'}`
                  ) : (
                    <>
                      Please verify with <Text style={{ fontWeight: 'bold' }}>
                        OTP
                      </Text> to complete your transfer
                    </>
                  )}
                </Text>
              </View>

              {showOtpInput && (
                <>
                  <View style={needsAuthOtpStyles.otpContainer}>
                    {otpFields.map((field, index) => (
                      <OTPInput
                        key={field.id}
                        width={34}
                        height={44}
                        spacing={3}
                        error={false}
                        control={otpControl}
                        name={`codeArray.${index}.code`}
                        focusNext={() =>
                          index < 8 && setFocus(`codeArray.${index + 1}.code`)
                        }
                        focusPrevious={() =>
                          index > 0 && setFocus(`codeArray.${index - 1}.code`)
                        }
                      />
                    ))}
                  </View>

                  <View>
                    <TouchableOpacity
                      style={needsAuthOtpStyles.verifyButton}
                      onPress={handleVerify}
                      disabled={isVerifyingOtp}
                    >
                      {isVerifyingOtp ? (
                        <ActivityIndicator color="#fff" />
                      ) : (
                        <Text style={needsAuthOtpStyles.verifyButtonText}>
                          Verify OTP
                        </Text>
                      )}
                    </TouchableOpacity>

                    <View style={needsAuthOtpStyles.bottomButtonContainer}>
                      <TouchableOpacity
                        onPress={() => {
                          setShowOtpInput(false);
                          resetOtp({ codeArray: Array(9).fill({ code: '' }) });
                        }}
                      >
                        <Text style={needsAuthOtpStyles.cancelButtonText}>
                          Cancel
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity onPress={handleSendOtp}>
                        <Text style={needsAuthOtpStyles.resendButtonText}>
                          Resend OTP
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </>
              )}

              {!showOtpInput && (
                <View style={needsAuthOtpStyles.buttonContainer}>
                  <TouchableOpacity
                    style={needsAuthOtpStyles.sendOtpButton}
                    onPress={handleSendOtp}
                  >
                    <Text style={needsAuthOtpStyles.sendOtpText}>Send OTP</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>
        </Modal>
      )}
      {isLoading && !needsAuth && (
        <Modal transparent animationType="none" visible={isLoading}>
          <View
            style={{
              flex: 1,
              justifyContent: 'center',
              alignItems: 'center',
              backgroundColor: 'rgba(0,0,0,0.3)',
            }}
          >
            <View
              style={{
                backgroundColor: 'white',
                padding: 24,
                borderRadius: 12,
                alignItems: 'center',
              }}
            >
              <ActivityIndicator size="large" color="#D6334E" />
              <Text style={{ marginTop: 16, color: '#333' }}>Sending...</Text>
            </View>
          </View>
        </Modal>
      )}
      {walletSubView === 'chooseToken' ? (
        <ChooseTokenList
          assets={assets}
          selectedSymbol={selectedSymbol}
          onSelect={handleTokenSelect}
        />
      ) : (
        <WalletTabContent
          amount={amount}
          onAmountChange={handleAmountChange}
          selectedAsset={selectedAsset}
          selectedSymbol={selectedSymbol}
          onChooseToken={handleChooseToken}
          onSend={handleSend}
          onClose={onClose}
          addQuick={addQuick}
          setMax={setMax}
          isSending={isLoading}
          recipientUserId={recipientUserId ?? null}
        />
      )}
    </>
  );
}

const needsAuthOtpStyles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: '#181A2A',
    borderRadius: 20,
    padding: 24,
    width: '90%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
    color: '#D6334E',
  },
  subtitle: {
    fontSize: 14,
    color: '#fff',
    textAlign: 'center',
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  otpInput: {
    width: 32,
    height: 48,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    textAlign: 'center',
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    backgroundColor: '#f9f9f9',
  },
  sendOtpButton: {
    backgroundColor: '#D6334E',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  sendOtpText: {
    color: '#fff',
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '600',
  },
  buttonContainer: {
    justifyContent: 'center',
    gap: 2,
  },
  button: {
    flex: 1,
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  verifyButton: {
    backgroundColor: '#D6334E',
    height: 40,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  verifyButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  resendButtonText: {
    color: '#D6334E',
    fontSize: 16,
    fontWeight: '600',
  },
  bottomButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
});
