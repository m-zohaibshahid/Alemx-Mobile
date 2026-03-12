import { FC, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Toast from 'react-native-toast-message';
import { StyleSheet } from 'react-native';
import {
  AppIcon,
  AppInput,
  AppScreen,
  AppText,
  AppTouchable,
  AppView,
  CurrencyIcon
} from '@app/wallet/common/components';
import {
  NavigationProp,
  RouteProp,
  StackActions,
  useFocusEffect,
  useNavigation,
  useRoute
} from '@react-navigation/native';
import { WalletParamList } from '@app/wallet/navigation/types';
import { WalletRoute } from '@app/wallet/navigation/constants';
import { useAppTheme } from '@app/wallet/common/theme';
import { FormikConfig } from 'formik';
import { useForm } from '@app/wallet/common/form';
import { AppButton } from '@app/wallet/common/components/AppButton/AppButton';
import {
  getTransferFormInitialValues,
  useTransferFormValidation
} from '@app/wallet/screens/TransferDetails/form';
import { TransferFormValues } from '@app/wallet/screens/TransferDetails/types';
import { AppImage } from '@app/wallet/common/components/AppImage/AppImage';
import {
  formatNumber,
  isNumber,
  roundTo
} from '@app/wallet/common/utils/number';
import { AmountValue } from '@app/wallet/components/AmountValue/AmountValue';
import { useAppToast } from '@app/wallet/common/components/AppToast/useAppToast';
import { useCreateCrossmintP2PTransfer, useCrossmintWallets } from 'wallet/useCrossmintWalletApi';
import { useWallet, useWalletEmailSigner } from '@crossmint/client-sdk-react-native-ui';
import { navigationRef } from 'lib/utils/navigation';
import { LoadingModal } from 'wallet/modals/LoadingModal/LoadingModal';

const InputAmountRightContent: FC<{
  symbol: string;
  onPress: () => void;
}> = ({ symbol, onPress }) => {
  const { colors } = useAppTheme();
  return (
    <AppView flexDirection='row'>
      <AppText>{symbol}</AppText>
      <AppView
        marginHorizontal={10}
        height={20}
        width={1}
        backgroundColor={colors.inputLabelColor}
      />
      <AppTouchable onPress={onPress}>
        <AppText color={colors.buttonPrimary}>MAX</AppText>
      </AppTouchable>
    </AppView>
  );
};

// Mock fee values
const MOCK_PLATFORM_FEE_PERCENTAGE = '1';
const MOCK_PLATFORM_FEE_AMOUNT = '0';

export const TransferDetailsScreen: FC = () => {
  const {
    params: { item, user }
  } = useRoute<RouteProp<WalletParamList, WalletRoute.TransferDetails>>();

  const { navigate, dispatch } = useNavigation<NavigationProp<WalletParamList>>();
  const { colors } = useAppTheme();
  const inputRefs = useRef([]);
  const { showError, showSuccess } = useAppToast();
  const [isLoading, setIsLoading] = useState(false);
  const { mutateAsync: createP2PTransfer } = useCreateCrossmintP2PTransfer();
  const { wallet } = useWallet();
  const { needsAuth } = useWalletEmailSigner();
  const { data } = useCrossmintWallets();
  const chain = data?.wallets?.[0].chainType || "solana";

  const getPlatformFeeAmount = useCallback((amount: string) => {
    const numAmount = Number(amount);
    if (isNumber(numAmount) && numAmount > 0) {
      return (numAmount * Number(MOCK_PLATFORM_FEE_PERCENTAGE) / 100).toFixed(2);
    }
    return MOCK_PLATFORM_FEE_AMOUNT;
  }, []);

  const name = useMemo(
    () => (user.username ? user.username : user.email),
    [user]
  );

  const onSubmit = useCallback<FormikConfig<TransferFormValues>['onSubmit']>(
    async ({ amount }, { setErrors }) => {
      if (!amount) {
        setErrors({ amount: 'Amount is required' });
        return;
      }

      setIsLoading(true);

      try {
        const transferPayload = {
          receiverUserId: String(user.user_id ?? user.id),
          asset: String(item.symbol ?? 'usdxm'),
          amount: String(amount),
        };

        console.log('Transfer payload:', transferPayload);

        const response = await createP2PTransfer(transferPayload);

        console.log('createP2PTransfer response:', response);

        if (response?.success && response?.transferTransaction?.address) {
          console.log('wallet--->', wallet)
          const tx = await wallet?.send(
            response?.transferTransaction?.address,
            item.symbol ?? 'usdxm',
            amount,
          );
          console.log("Transaction success:", tx);
          console.log('Explorer:', tx?.explorerLink);
          Toast.show({
            type: 'success',
            text1: 'Transaction Successful!',
            text2: 'Your money has been sent.',
            position: 'top',
            visibilityTime: 1200,
          });

          if (navigationRef.isReady() && navigationRef.current) {
            navigationRef.navigate('TransactionSuccess', {
              amount: String(amount),
              recipient: user?.username || '',
              recipientId: user?.id || '',
              orderId: response?.transferTransaction?.address || '',
              paymentMethod: chain,
              paidWith: `${amount} ${(item.symbol ?? 'USDT').toUpperCase()}`,
              source: 'TransferDetails',
            });
          }

        } else {
          Toast.show({
            type: 'error',
            text1: 'Transfer Failed!',
            text2: 'Please try again.',
            position: 'top',
            visibilityTime: 1200,
          });
        }
      } catch (error: any) {
        if (error) {
          Toast.show({
            type: 'error',
            text1: error?.message || 'Transfer Failed!',
            position: 'top',
            visibilityTime: 1700,
          });
          return;
        };
        Toast.show({
          type: 'error',
          text1: 'Failed to initiate transfer.',
          text2: 'Please try again.',
          position: 'top',
          visibilityTime: 1200,
        });
      } finally {
        setIsLoading(false);
      }
    },
    [item, user, name, navigate, showError, showSuccess, needsAuth, createP2PTransfer, wallet]
  );

  const validationSchema = useTransferFormValidation(
    roundTo(
      Number(item?.totalBalanceAcrossNetworks.balance ?? 0),
      item.networks[0]?.asset.decimals ?? 4
    ).toString()
  );

  const initialValues = useMemo(() => getTransferFormInitialValues(), []);

  const { fields, formik } = useForm({
    initialValues,
    validationSchema,
    onSubmit
  });

  const changeUserHandler = useCallback(() => {
    dispatch(StackActions.push(WalletRoute.TransferUser, { item }));
  }, [dispatch, item]);

  const changeAssetHandler = useCallback(() => {
    dispatch(StackActions.push(WalletRoute.TransferAsset, { user }));
  }, [dispatch, user]);

  const platformFeeAmount = useMemo(
    () => getPlatformFeeAmount(fields.amount.value),
    [fields.amount.value, getPlatformFeeAmount]
  );

  // const receivedAmount = useMemo(
  //   () =>
  //     isNumber(Number(fields.amount.value)) && Number(fields.amount.value) > 0
  //       ? Number(fields.amount.value) - Number(platformFeeAmount)
  //       : '0.00',
  //   [platformFeeAmount, fields.amount.value]
  // );
  const receivedAmount = useMemo(
    () =>
      isNumber(Number(fields.amount.value)) && Number(fields.amount.value) > 0
        ? fields.amount.value
        : '0.00',
    [fields.amount.value]
  );

  useFocusEffect(
    useCallback(() => {
      void formik.setValues({ amount: '' });
      formik.setErrors({});
      void formik.setTouched({ amount: false });
    }, []) // eslint-disable-line react-hooks/exhaustive-deps
  );

  useEffect(() => {
    inputRefs.current = inputRefs.current.slice(0, 9);
  }, []);

  return (
    <AppScreen title='Transfer'>
      <AppView flex={1}>
        <LoadingModal visible={isLoading && !needsAuth} message="Sending..." />

        <AppInput
          onPress={changeUserHandler}
          editable={false}
          value={name}
          leftContent={
            <AppView
              justifyContent='center'
              alignItems='center'
              height={30}
              width={30}
              borderRadius={30}
              backgroundColor={colors.buttonPrimary}>
              <AppText>{name.slice(0, 1).toUpperCase()}</AppText>
            </AppView>
          }
          rightContent={
            <AppIcon
              onPress={changeUserHandler}
              name='ChevronRight'
              color={colors.white}
            />
          }
          title='To'
        />
        <AppInput
          onPress={changeAssetHandler}
          editable={false}
          value={item.name}
          leftContent={
            <AppView justifyContent='center' alignItems='center' >
              <CurrencyIcon
                symbol={item.symbol}
                size={24}
              />
            </AppView>
          }
          title='Coin'
          rightContent={
            <AppIcon
              onPress={changeAssetHandler}
              name='ChevronRight'
              color={colors.white}
            />
          }
        />
        <AppInput
          keyboardType='numeric'
          placeholder='Paste amount'
          title='Amount'
          {...fields.amount}
          value={fields.amount.value.replace(',', '.').replace(' ', '')}
          rightContent={
            <InputAmountRightContent
              onPress={() =>
                fields.amount.setValue(
                  roundTo(
                    Number(item?.totalBalanceAcrossNetworks.balance ?? 0),
                    item.networks[0]?.asset.decimals ?? 4
                  ).toString()
                )
              }
              symbol={item.symbol}
            />
          }
        />
        <AppView flexDirection='row'>
          <AppText color={colors.inputLabelColor}>Available: </AppText>
          <AmountValue
            hideNegative
            value={Number(item?.totalBalanceAcrossNetworks.balance)}
            Component={
              <AppText
                textAlign='right'
                ellipsizeMode='middle'
                numberOfLines={1}
                textStyle='regular_14_20'
              />
            }
          />
        </AppView>
      </AppView>
      <AppView marginVertical={10}>
        {/* <AppView flexDirection='row' justifyContent='space-between'>
          <AppText color={colors.inputLabelColor}>
            Processing fee
          </AppText>
          <AppView width='50%' flexDirection='row' justifyContent='flex-end'>
            <AmountValue
              value={0.00}
            />
            <AppText marginLeft={10}>{item.symbol}</AppText>
          </AppView>
        </AppView> */}

        <AppView flexDirection='row' justifyContent='space-between'>
          <AppText color={colors.inputLabelColor}>Receive Amount</AppText>
          <AppView width='50%' justifyContent='flex-end' flexDirection='row'>
            <AmountValue
              hideNegative
              value={receivedAmount}
              Component={
                <AppText
                  textAlign='right'
                  ellipsizeMode='middle'
                  numberOfLines={1}
                  textStyle='medium_14_20'
                />
              }
            />
            <AppText marginLeft={10}>{item.symbol}</AppText>
          </AppView>
        </AppView>
      </AppView>
      <AppButton
        disabled={!formik.isValid || !formik.dirty || isLoading}
        title='SEND'
        onPress={formik.submitForm}
      />
    </AppScreen>
  );
};

// OTP Modal styles
const styles = StyleSheet.create({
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

