import { FC, useCallback, useMemo, useState } from 'react';
import {
  AppInput,
  AppScreen,
  AppText,
  AppTouchable,
  AppView
} from '@app/wallet/common/components';
import {
  NavigationProp,
  RouteProp,
  useNavigation,
  useRoute
} from '@react-navigation/native';
import { WalletParamList } from '@app/wallet/navigation/types';
import { WalletRoute } from '@app/wallet/navigation/constants';
import { useAppTheme } from '@app/wallet/common/theme';
import { useWallet, useWalletEmailSigner } from '@crossmint/client-sdk-react-native-ui';

type AssetsData = any;
import { FormikConfig } from 'formik';
import { useForm } from '@app/wallet/common/form';
import { WithdrawFormValues } from '@app/wallet/screens/WithdrawDetails/types';
import {
  getWithdrawFormInitialValues,
  useWithdrawFormValidation
} from '@app/wallet/screens/WithdrawDetails/form';
import { AppButton } from '@app/wallet/common/components/AppButton/AppButton';
import {
  formatNumber,
  isNumber,
  roundTo
} from '@app/wallet/common/utils/number';
import { AmountValue } from '@app/wallet/components/AmountValue/AmountValue';
import { useAppToast } from '@app/wallet/common/components/AppToast/useAppToast';
import Toast from 'react-native-toast-message';
import { LoadingModal } from 'wallet/modals/LoadingModal/LoadingModal';

const InputAmountRightContent: FC<{
  item: AssetsData;
  onPress: () => void;
}> = ({ item, onPress }) => {
  const { colors } = useAppTheme();
  return (
    <AppView flexDirection='row'>
      <AppText textStyle='regular_14_20'>{item.symbol}</AppText>
      <AppView
        marginHorizontal={10}
        height={20}
        width={1}
        backgroundColor={colors.inputLabelColor}
      />
      <AppTouchable justifyContent='center' onPress={onPress}>
        <AppText textStyle='regular_12_18' color={colors.buttonPrimary}>
          MAX
        </AppText>
      </AppTouchable>
    </AppView>
  );
};

// Mock fee values
const MOCK_NETWORK_FEE = 1.5;
const MOCK_PLATFORM_FEE_PERCENTAGE = '3';
const MOCK_PLATFORM_FEE_AMOUNT = '0';

export const WithdrawDetailsScreen: FC = () => {

  const {
    params: { item }
  } = useRoute<RouteProp<WalletParamList, WalletRoute.WithdrawDetails>>();
  const { navigate } = useNavigation<NavigationProp<WalletParamList>>();
  const { colors } = useAppTheme();
  const { showSuccess, showError } = useAppToast();
  const { wallet } = useWallet();
  const { needsAuth } = useWalletEmailSigner();
  const [isLoading, setIsLoading] = useState(false);

  // console.log('needsAuth__________', needsAuth)

  // Calculate platform fee based on amount
  const getPlatformFeeAmount = useCallback((amount: string) => {
    const numAmount = Number(amount);
    if (isNumber(numAmount) && numAmount > 0) {
      return ((numAmount - MOCK_NETWORK_FEE) * Number(MOCK_PLATFORM_FEE_PERCENTAGE) / 100).toFixed(2);
    }
    return MOCK_PLATFORM_FEE_AMOUNT;
  }, []);

  const onSubmit = useCallback<FormikConfig<WithdrawFormValues>['onSubmit']>(
    async ({ address, amount }, { setErrors }) => {
      if (!amount) {
        setErrors({ amount: 'Amount is required' });
        return;
      }
      setIsLoading(true);
      try {
        if (!wallet) {
          setIsLoading(false);
          showError('Wallet not available');
          return;
        }
        const tx = await wallet.send(
          address,
          item.cryptoAsset.symbol,
          amount
        );

        console.log('Transaction successful:', tx);

        Toast.show({
          type: 'success',
          text1: 'Withdrawal Successful!',
          text2: 'Money successfully moved!',
          position: 'top',
          visibilityTime: 1200,
        });
        navigate(WalletRoute.TransactionSuccess, {
          amount: String(amount),
          walletAddress: address,
          paidWith: `${amount} ${(item.cryptoAsset.symbol).toUpperCase()}`,
          source: 'WithdrawDetails',
        });
      } catch (error: any) {
        setIsLoading(false);
        Toast.show({
          type: 'error',
          text1: error?.message || 'Withdrawal failed',
          text2: 'Recipient Wallet not found',
          position: 'top',
          visibilityTime: 1200,
        });
      } finally {
        setIsLoading(false);
      }
    },
    [navigate, showSuccess, showError, wallet, item, needsAuth]
  );

  const validationSchema = useWithdrawFormValidation(
    roundTo(
      Number(item.balancesByAsset?.balance ?? 0),
      item.cryptoAsset.decimals ?? 4
    ).toString()
  );

  const initialValues = useMemo(() => getWithdrawFormInitialValues(), []);

  const { fields, formik } = useForm({
    initialValues,
    validationSchema,
    onSubmit
  });

  const platformFeeAmount = useMemo(
    () => getPlatformFeeAmount(fields.amount.value),
    [fields.amount.value, getPlatformFeeAmount]
  );

  const receivedAmount = useMemo(
    () =>
      isNumber(Number(fields.amount.value)) && Number(fields.amount.value) > 0
        ? Number(fields.amount.value) -
        Number(MOCK_NETWORK_FEE) -
        Number(platformFeeAmount)
        : '0.00',
    [platformFeeAmount, fields.amount.value]
  );

  return (
    <AppScreen
      title={`Withdraw ${item?.cryptoAsset.symbol}`}>
      <AppView flex={1}>
        <LoadingModal visible={isLoading && !needsAuth} message="Sending..." />

        {/* Main Withdraw Form */}
        <AppView flex={1}>
          <AppInput
            placeholder='Paste receiving address'
            title='Address'
            {...fields.address}
          />
          <AppInput
            type='notActive'
            editable={false}
            title='Network'
            value={item.network.name}
          />
          <AppInput
            keyboardType='numeric'
            placeholder='Min amount 10 USDT '
            title='Withdraw amount'
            {...fields.amount}
            value={fields.amount.value.replace(',', '.').replace(' ', '')}
            rightContent={
              <InputAmountRightContent
                onPress={() =>
                  fields.amount.setValue(
                    roundTo(
                      Number(item.balancesByAsset?.balance ?? 0),
                      item.cryptoAsset.decimals ?? 4
                    ).toString()
                  )
                }
                item={item.cryptoAsset}
              />
            }
          />
          <AppView flexDirection='row'>
            <AppText color={colors.inputLabelColor}>Available: </AppText>
            <AmountValue
              hideNegative
              value={Number(item.balancesByAsset?.balance ?? 0)}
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
          <AppView flexDirection='row' justifyContent='space-between'>
            <AppText color={colors.inputLabelColor}>
              Processing fee
            </AppText>
            <AppView width='50%' flexDirection='row' justifyContent='flex-end'>
              <AmountValue value={0.00} />
              <AppText marginLeft={10}>{item.cryptoAsset.symbol}</AppText>
            </AppView>
          </AppView>

          <AppView flexDirection='row' justifyContent='space-between'>
            <AppText color={colors.inputLabelColor}>Network fee</AppText>
            <AppView width='50%' flexDirection='row' justifyContent='flex-end'>
              <AmountValue value={0.00} />
              <AppText marginLeft={10}>{item.cryptoAsset.symbol}</AppText>
            </AppView>
          </AppView>
          <AppView flexDirection='row' justifyContent='space-between'>
            <AppText color={colors.inputLabelColor}>Receive Amount</AppText>
            <AppView width='50%' justifyContent='flex-end' flexDirection='row'>
              <AmountValue
                hideNegative
                value={fields.amount.value}
                Component={
                  <AppText
                    textAlign='right'
                    ellipsizeMode='middle'
                    numberOfLines={1}
                    textStyle='medium_14_20'
                  />
                }
              />
              <AppText marginLeft={10}>{item.cryptoAsset.symbol}</AppText>
            </AppView>
          </AppView>
        </AppView>

        <AppButton
          disabled={!formik.isValid || !formik.dirty || isLoading || needsAuth}
          title='SEND'
          onPress={formik.submitForm}
        />
      </AppView>
    </AppScreen>
  );
};
