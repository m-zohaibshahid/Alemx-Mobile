import React, {
  useRef,
  useState,
  useCallback,
} from 'react';
import { TouchableOpacity, View } from 'react-native';
// import { useAccount } from 'wagmi';
import Toast from 'react-native-toast-message';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import TextInputMask from 'react-native-text-input-mask';

import Button from 'components/button';
import { showErrorToast } from 'lib/utils/toast';
import Caption from 'components/typography/caption';
import LoadingModal from 'components/modals/loading';
import Headline from 'components/typography/headline';
import useWithdraw from 'services/wallet/use-withdraw';
import TextPrimary from 'components/typography/text-primary';
import ActionSheet from 'components/bottom-sheets/action-sheet';
import { ALEMX_POINT_SYMBOL } from 'lib/constants/alemx-symbol';
import useWalletBalance from 'services/wallet/use-wallet-balance';
import WithdrawIcon from 'assets/svgs/withdraw.svg';


function WithdrawButton() {
  // const { address, status } = useAccount();
  const { mutate: withdraw, isPending } = useWithdraw();
  const { data, refetch: refetchBalance } = useWalletBalance({
    asset_symbol: ALEMX_POINT_SYMBOL,
  });

  const balanceData = data?.data?.[0];
  const balance = balanceData?.funding_balance?.available_balance ?? 0;
  const symbol = balanceData?.asset_symbol ?? ALEMX_POINT_SYMBOL;

  const [amount, setAmount] = useState('');
  const withdrawRef = useRef<BottomSheetModal>(null);

  const handleOpenWithdrawSheet = useCallback(() => {
    withdrawRef.current?.present();
  }, []);

  const handleCloseWithdrawSheet = useCallback(() => {
    withdrawRef.current?.dismiss();
  }, []);

  function handleWithdrawBtnPress() {
    //  if (!address || status !== 'connected') {
    //   Toast.show({
    //     type: 'info',
    //     text1: 'Please connect your wallet first',
    //   });

    //   return;
    // }

    handleOpenWithdrawSheet();
  }

  function handleWithdraw() {
    const amountValue = Number(amount);

    if (!amountValue || isNaN(amountValue)) {
      Toast.show({
        type: 'error',
        text1: 'Amount is in wrong format',
      });

      return;
    }

    withdraw({
      amount: Number(amount),
      asset_symbol: ALEMX_POINT_SYMBOL,
      // wallet_address: address!,
      wallet_address: '',
    }, {
      onSuccess: () => {
        refetchBalance();

        Toast.show({
          type: 'success',
          text1: `${amount} ${ALEMX_POINT_SYMBOL} successfully withdrawn`,
        });

        handleCloseWithdrawSheet();
        setAmount('');
      },
      onError: (err) => {
        // @ts-ignore
        const errorMessage = err.response?.data?.error;

        showErrorToast(errorMessage ?? 'Withdraw failed');
      }
    })
  }

  const sendButtonDisabled = !amount || Number(amount) <= 0 || Number(amount) > balance;

  return (
    <>
      {isPending && <LoadingModal />}
      <TouchableOpacity
        onPress={handleWithdrawBtnPress}
        className='w-20 h-20 items-center justify-center bg-secondary-bg rounded-2xl mr-3'
      >
        <WithdrawIcon />
        <Caption className='text-txt-dm-primary mt-2'>
          Withdraw
        </Caption>
      </TouchableOpacity>
      <ActionSheet
        height={550}
        title='Withdrawn'
        ref={withdrawRef}
      >
        <Headline className='text-xl mb-3 mt-10'>
          Send
        </Headline>
        <View
          className='bg-[#08080A] border border-brdr-primary-dm rounded-2xl h-[70px] flex-row items-center justify-center px-3'
        >
          <TextInputMask
            value={amount}
            mask='[999999]'
            onChangeText={setAmount}
            cursorColor='transparent'
            keyboardType='number-pad'
            className='text-[24px] font-int-semibold flex-1 h-full'
          />
          {/* <View className='flex-row items-center'>
            <Caption className='text-center mt-2'>
              ~{balance} {symbol}
            </Caption>
            <View className='flex-row items-center bg-dm-secondary h-[38px] rounded-xl px-3 ml-3'>
              <StyledFastImage
                className='w-[14px] h-[14px]'
                source={require('assets/images/bitcoin.png')}
              />
              <TextPrimary className='ml-1.5'>
                BTC
              </TextPrimary>
            </View>
          </View> */}
        </View>
        <View className='flex-row items-center mx-4 mt-2 mb-10'>
          <Caption className='mr-1'>
            Balance:
          </Caption>
          <Caption className='text-txt-dm-primary'>
            {balance} {symbol}
          </Caption>
        </View>
        <Headline className='text-xl mb-3'>
          To
        </Headline>
        <View
          className='bg-[#08080A] border border-brdr-primary-dm rounded-2xl h-[70px] justify-center px-5 mb-8'
        >
          <TextPrimary
            numberOfLines={1}
            ellipsizeMode='head'
          >
            {/* {address} */}
            {'address'}
          </TextPrimary>
        </View>
        <Button
          onPress={handleWithdraw}
          disabled={sendButtonDisabled}
        >
          Send
        </Button>
        <Caption className='text-center mt-5 mx-5'>
          By clicking the button above you agree to Terms and Conditions of service and our Privacy Policy
        </Caption>
      </ActionSheet>
    </>
  );
}

export default WithdrawButton;
