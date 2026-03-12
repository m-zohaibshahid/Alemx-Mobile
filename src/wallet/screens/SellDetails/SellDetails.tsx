import { AppIcon, AppScreen, AppText, AppTouchable, AppView } from 'wallet/common/components';
import { useAppTheme } from 'wallet/common/theme';
import React, { useCallback, useEffect, useState, useMemo } from 'react';
import { AppButton } from 'wallet/common/components/AppButton/AppButton';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { WalletParamList } from 'wallet/navigation/types';
import { WalletRoute } from 'wallet/navigation/constants';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Toast from 'react-native-toast-message';
import SellDetailsItem from 'wallet/components/SellDetailItem/SellDetailItem';
import { useSwapCurrencies } from '../Wallet/hooks/useStrigaTradeSwap';
import { SwapRequest } from '../Wallet/hooks/type';
import { useBalances } from '../Wallet/hooks/useAllBalances';
import { ActionType, ActiveField, Asset, SelectingForBox, SellBoxProps, SellDetailsScreenProps } from './type';
import { AppActivityIndicator } from 'wallet/common/components/AppActivityIndicator/AppActivityIndicator';
import { useQueryClient } from '@tanstack/react-query';

const EMPTY_ASSET = {
    asset_symbol: '',
    name: '',
    price: 0,
    image: null,
    available_balance: 0,
    balance: 0,
    sellPrice: 0,
    symbol: '',
    price_usd: 0,
};

const convertAmount = (
    amount: number,
    fromPriceUsd?: number,
    toPriceUsd?: number
) => {
    if (!amount || !fromPriceUsd || !toPriceUsd) return '';
    return ((amount * fromPriceUsd) / toPriceUsd).toFixed(6);
};

export const SellDetailsScreen = ({ route }: SellDetailsScreenProps) => {
    const navigation = useNavigation<NativeStackNavigationProp<WalletParamList>>();
    const { colors } = useAppTheme();
    const queryClient = useQueryClient();

    const [activeField, setActiveField] = useState<ActiveField>('from');
    const [isSwapped, setIsSwapped] = useState(false);
    const [fromValue, setFromValue] = useState('');
    const [toValue, setToValue] = useState('');
    const [loading, setLoading] = useState(false);

    const { mutate: swapMutate } = useSwapCurrencies();
    const { data: balanceData, refetch, isLoading } = useBalances();

    const actionType = route.params?.actionType as ActionType;
    const screenTitle = actionType === 'sell' ? 'Sell' : 'Buy';

    useFocusEffect(
        useCallback(() => {
            refetch();
        }, [refetch])
    );

    // Initialize with route params if available
    const [sellCurrency, setSellCurrency] = useState<Asset>(() => {
        if (route.params?.selectedSellAsset) {
            return route.params.selectedSellAsset;
        }
        if (route.params?.selectedAsset && route.params?.selectingForBox === 'sell') {
            return route.params.selectedAsset;
        }
        if (actionType === 'buy') {
            return EMPTY_ASSET;
        }
        if (actionType === 'sell') {
            return {
                asset_symbol: 'USDC',
                name: 'USD Coin',
                price: 0,
                image: require('assets/images/Usdc.png'),
                available_balance: 0,
                balance: 0,
                sellPrice: 0,
                symbol: 'USDC',
                price_usd: 0,
            }
        }
    });

    const [receiveCurrency, setReceiveCurrency] = useState<Asset>(() => {
        if (route.params?.selectedReceiveAsset) {
            return route.params.selectedReceiveAsset;
        }
        if (route.params?.selectedAsset && route.params?.selectingForBox === 'receive') {
            return route.params.selectedAsset;
        }
        if (actionType === 'buy') {
            return {
                asset_symbol: 'EUR',
                name: 'Euro',
                price: 0,
                image: require('assets/images/Euro.png'),
                available_balance: 0,
                balance: 0,
                sellPrice: 0,
                symbol: 'EUR',
                price_usd: 0,
            }
        }
        if (actionType === 'sell') {
            return EMPTY_ASSET;
        }
    });

    useEffect(() => {
        if (!balanceData) return;

        if (actionType === 'buy' && balanceData.fiat?.length > 0) {
            if (receiveCurrency.asset_symbol === 'EUR' && receiveCurrency.available_balance === 0) {
                setReceiveCurrency(prev => ({
                    ...prev,
                    available_balance: Number(balanceData.fiat[0].available_balance),
                    price_usd: Number(balanceData.fiat[0].price_usd),
                }));
            }
        }
    }, [balanceData, actionType, receiveCurrency]);

    useEffect(() => {
        if (!balanceData) return;

        if (actionType === 'sell' && balanceData.crypto?.length > 0) {
            if (sellCurrency.asset_symbol === 'USDC' && sellCurrency.available_balance === 0) {
                const usdcData = balanceData.crypto.find(c => c.asset_symbol === 'USDC');
                if (usdcData) {
                    setSellCurrency(prev => ({
                        ...prev,
                        available_balance: Number(usdcData.available_balance),
                        price_usd: Number(usdcData.price_usd),
                    }));
                }
            }
        }
    }, [balanceData, actionType, sellCurrency]);

    // Handle route param changes
    useEffect(() => {
        if (route.params?.selectedAsset && route.params?.selectingForBox) {
            const { selectedAsset, selectingForBox } = route.params;
            if (selectingForBox === 'sell') {
                setSellCurrency(selectedAsset as Asset);
            } else if (selectingForBox === 'receive') {
                setReceiveCurrency(selectedAsset as Asset);
            }
            setActiveField('from');
        }

        if (route.params?.fromValue !== undefined) {
            setFromValue(route.params.fromValue);
        }
        if (route.params?.toValue !== undefined) {
            setToValue(route.params.toValue);
        }
    }, [route.params]);

    // Currency conversion effect
    useEffect(() => {
        if (!sellCurrency.asset_symbol || !receiveCurrency.asset_symbol) return;

        if (activeField === 'from' && fromValue) {
            const numeric = parseFloat(fromValue);
            if (!isNaN(numeric)) {
                const converted = (numeric * sellCurrency.price_usd) / receiveCurrency.price_usd;
                setToValue(converted.toFixed(3));
            }
        }

        if (activeField === 'to' && toValue) {
            const numeric = parseFloat(toValue);
            if (!isNaN(numeric)) {
                const converted = (numeric * receiveCurrency.price_usd) / sellCurrency.price_usd;
                setFromValue(converted.toFixed(3));
            }
        }
    }, [sellCurrency, receiveCurrency, fromValue, toValue, activeField]);

    // Validation
    const isFromValueValid =
        actionType === 'buy' ? true : parseFloat(fromValue || '0') <= sellCurrency.available_balance;
    const isToValueValid =
        actionType === 'sell' ? true : parseFloat(toValue || '0') <= receiveCurrency.available_balance;
    const isButtonEnabledFinal =
        isFromValueValid &&
        isToValueValid &&
        fromValue !== '' &&
        toValue !== '' &&
        parseFloat(fromValue) !== 0 &&
        parseFloat(toValue) !== 0;

    // Event Handlers
    const handleMaxPress = useCallback(() => {
        handleSwap();
        setFromValue(receiveCurrency.price.toString());
        setToValue(sellCurrency.price.toString());
    }, [sellCurrency.price, receiveCurrency.price]);

    const handleSelectSellCurrency = useCallback(() => {
        navigation.navigate(WalletRoute.Sell, {
            selectingForBox: 'sell' as SelectingForBox,
            currentSellAsset: sellCurrency,
            currentReceiveAsset: receiveCurrency,
            fromValue,
            toValue,
            actionType,
        });
    }, [navigation, sellCurrency, receiveCurrency, fromValue, toValue]);

    const handleSelectReceiveCurrency = useCallback(() => {
        if (actionType === 'sell') {
            navigation.navigate(WalletRoute.Sell, {
                selectingForBox: 'receive' as SelectingForBox,
                currentSellAsset: sellCurrency,
                currentReceiveAsset: receiveCurrency,
                fromValue,
                toValue,
                actionType,
            });
        }
    }, [navigation, sellCurrency, receiveCurrency, fromValue, toValue]);

    const handleSwap = useCallback(() => {
        if (actionType === 'sell') {
            // Prevent swap if receiveCurrency is empty/default
            const isReceiveEmpty =
                receiveCurrency.asset_symbol === '' &&
                receiveCurrency.name === '' &&
                receiveCurrency.price === 0 &&
                receiveCurrency.image === null &&
                receiveCurrency.available_balance === 0 &&
                receiveCurrency.balance === 0 &&
                receiveCurrency.sellPrice === 0;

            if (isReceiveEmpty) return;

            setSellCurrency(receiveCurrency);

            setReceiveCurrency(EMPTY_ASSET);

            // Swap input values
            setFromValue(toValue);
            setToValue(fromValue);
            setIsSwapped(prev => !prev);
        }
    }, [sellCurrency, receiveCurrency, fromValue, toValue]);

    const handleSubmit = useCallback(() => {
        if (!isButtonEnabledFinal) return;

        const swapData: SwapRequest = {
            from_currency:
                actionType === 'buy' ? receiveCurrency.asset_symbol : sellCurrency.asset_symbol,
            to_currency:
                actionType === 'buy' ? sellCurrency.asset_symbol : receiveCurrency.asset_symbol,
            amount: actionType === 'buy' ? toValue : fromValue,
            memo: pairKey,
        };

        console.log('Submitting Swap Data:', swapData);

        setLoading(true);

        swapMutate(swapData, {
            onSuccess: (response: any) => {
                console.log('Swap API Success Response:', response);
                queryClient.invalidateQueries({
                    queryKey: ['balances']
                });

                Toast.show({
                    type: 'success',
                    text1: response.success ? 'Swap successful' : 'Swap failed',
                    text2: response.success
                        ? `Transaction ID: ${response.transactionId}`
                        : response.error || 'Something went wrong',
                    position: 'top',
                    visibilityTime: 5000,
                });
            },
            onError: (error: Error) => {
                console.log('Swap API Error:', error);
                Toast.show({
                    type: 'error',
                    text1: 'Swap failed',
                    text2: error?.message || 'Something went wrong',
                    position: 'top',
                    visibilityTime: 5000,
                });
            },
            onSettled: () => {
                console.log('Swap API Settled');
                setLoading(false);
                navigation.navigate(WalletRoute.Wallet);
            },
        });
    }, [
        isButtonEnabledFinal,
        actionType,
        sellCurrency,
        receiveCurrency,
        fromValue,
        toValue,
        swapMutate,
        navigation,
    ]);

    const handleFromValueChange = useCallback((value: string) => {
        setActiveField('from');
        setFromValue(value);

        if (!sellCurrency.price_usd || !receiveCurrency.price_usd) {
            setToValue('');
            return;
        }

        const amount = parseFloat(value);
        if (isNaN(amount)) {
            setToValue('');
            return;
        }

        const converted = convertAmount(
            amount,
            Number(sellCurrency.price_usd),
            Number(receiveCurrency.price_usd)
        );

        setToValue(converted);
    }, [sellCurrency.price_usd, receiveCurrency.price_usd]);


    const handleToValueChange = useCallback((value: string) => {
        setActiveField('to');
        setToValue(value);

        if (!sellCurrency.price_usd || !receiveCurrency.price_usd) {
            setFromValue('');
            return;
        }

        const amount = parseFloat(value);
        if (isNaN(amount)) {
            setFromValue('');
            return;
        }

        const converted = convertAmount(
            amount,
            Number(receiveCurrency.price_usd),
            Number(sellCurrency.price_usd)
        );

        setFromValue(converted);
    }, [sellCurrency.price_usd, receiveCurrency.price_usd]);

    const boxes = useMemo<SellBoxProps[]>(() => {
        const sellBox: SellBoxProps = {
            title: actionType === 'sell' ? 'Sell' : 'Buy',
            asset_symbol: sellCurrency.asset_symbol,
            balance: sellCurrency.available_balance || 0,
            value: fromValue,
            onInputChange: handleFromValueChange,
            image: sellCurrency.image,
            onCurrencyPress: handleSelectSellCurrency,
            hasError: !isFromValueValid,
            onMaxPress: handleMaxPress,
            showMaxButton: isSwapped ? false : true,
            price_usd: sellCurrency.price_usd,
        };

        const receiveBox: SellBoxProps = {
            title: actionType === 'sell' ? 'Receive' : 'Pay With',
            asset_symbol: receiveCurrency.asset_symbol,
            balance: receiveCurrency.available_balance || 0,
            value: toValue,
            onInputChange: handleToValueChange,
            image: receiveCurrency.image,
            onCurrencyPress: handleSelectReceiveCurrency,
            hasError: !isToValueValid,
            onMaxPress: handleMaxPress,
            showMaxButton: isSwapped ? true : false,
            price_usd: receiveCurrency.price_usd,
        };

        return [sellBox, receiveBox];
    }, [
        actionType,
        sellCurrency,
        receiveCurrency,
        fromValue,
        toValue,
        isFromValueValid,
        isToValueValid,
        isSwapped,
        handleFromValueChange,
        handleToValueChange,
        handleSelectSellCurrency,
        handleSelectReceiveCurrency,
        handleMaxPress,
    ]);

    const pairKey = actionType === 'buy'
        ? `${receiveCurrency.asset_symbol} -- ${sellCurrency.asset_symbol}`
        : `${sellCurrency.asset_symbol} -- ${receiveCurrency.asset_symbol}`;

    const getIconName = useCallback(() => {
        if (actionType === 'buy') {
            return 'SvgArrowUp';
        }
        return isSwapped ? 'SvgArrowUp' : 'DownArrowIcon';
    }, [actionType, isSwapped]);

    const isAlemSell = useMemo(() => sellCurrency.name === 'Alemx', [sellCurrency.name]);
    const isValueEntered = fromValue !== '' || toValue !== '';
    const isCurrencyNotSelected = !sellCurrency.asset_symbol || !receiveCurrency.asset_symbol;
    const showCurrencyWarning = isValueEntered && isCurrencyNotSelected;

    return (
        <AppScreen title={screenTitle} onBackPress={() => navigation.navigate(WalletRoute.Wallet)}>
            <AppView flex={1} justifyContent='space-between' flexDirection='column'>
                <AppView gap={12} position="relative">
                    {boxes.map((box, index) => (
                        <SellDetailsItem key={index} {...box} />
                    ))}

                    {(loading || isLoading) && (
                        <AppView
                            position="absolute"
                            top={280}
                            left={0}
                            right={0}
                            bottom={0}
                            justifyContent="center"
                            alignItems="center"
                            zIndex={999}
                        >
                            <AppActivityIndicator size='large' type='primary' />
                        </AppView>
                    )}

                    {!isLoading &&
                        actionType === 'buy' &&
                        receiveCurrency.available_balance === 0 && (
                            <AppText color={colors.negativeStatus} fontSize={12}>
                                Your current available balance is low you are not able to Buy.
                            </AppText>
                        )}

                    {!isLoading &&
                        actionType === 'sell' &&
                        sellCurrency.available_balance === 0 && (
                            <AppText color={colors.negativeStatus} fontSize={12}>
                                Your current available balance is low you are not able to Sell.
                            </AppText>
                        )}

                    {(!isFromValueValid || !isToValueValid) && (
                        <AppText color={colors.negativeStatus} fontSize={12}>
                            Amount entered is too high.
                        </AppText>
                    )}

                    {showCurrencyWarning && (
                        <AppText color={colors.negativeStatus} fontSize={12}>
                            Please select a currency for amount conversion.
                        </AppText>
                    )}

                    {isAlemSell && (
                        <AppView
                            width={'auto'}
                            padding={12}
                            backgroundColor={colors.warningStatus}
                            borderRadius={8}
                            borderWidth={1}
                            borderColor={colors.negativeStatus}
                            flexDirection='row'
                            gap={12}
                        >
                            <AppIcon name='Warning' color={colors.white} />
                            <AppView width={310} flexDirection='column' gap={14}>
                                <AppText fontSize={14} fontWeight={700}>
                                    Pay attention! Network fee or this transaction will be increased.
                                </AppText>
                                <AppText fontSize={14}>
                                    You currently have USDT in different networks. For this withdrawal, ALEMX will make a cross-chain exchange so that you can get all your assets.
                                </AppText>
                            </AppView>
                        </AppView>
                    )}

                    <AppTouchable
                        onPress={handleSwap}
                        width={40}
                        height={40}
                        padding={12}
                        justifyContent='center'
                        alignItems='center'
                        borderRadius={100}
                        borderWidth={1}
                        borderColor={colors.swapBoxBorderColor}
                        backgroundColor={colors.primary}
                        position='absolute'
                        left="50%"
                        marginLeft={-20}
                        top={116}
                        zIndex={99}
                    >
                        <AppIcon
                            name={getIconName()}
                        />
                    </AppTouchable>
                </AppView>

                <AppView marginBottom={20} flexDirection='column' gap={16}>
                    <AppView flexDirection='column' gap={6}>
                        <AppView flexDirection='row' justifyContent='space-between'>
                            <AppText fontSize={12} fontWeight={400} lineHeight={16} color={colors.inputLabelColor}>
                                Network fee
                            </AppText>
                            <AppText fontSize={12} fontWeight={400} lineHeight={16} color={colors.white}>
                                0.00
                            </AppText>
                        </AppView>

                        {isAlemSell && (
                            <AppView paddingLeft={12}>
                                <AppView
                                    flexDirection='row' justifyContent='space-between'
                                >
                                    <AppText fontSize={12} fontWeight={400} lineHeight={16} color={colors.inputLabelColor}>
                                        Receive amount
                                    </AppText>
                                    <AppText fontSize={12} fontWeight={400} lineHeight={16} color={colors.inputLabelColor}>
                                        50,00 USDT
                                    </AppText>
                                </AppView>
                                <AppView
                                    flexDirection='row' justifyContent='space-between'
                                >
                                    <AppText fontSize={12} fontWeight={400} lineHeight={16} color={colors.inputLabelColor}>
                                        Receive amount
                                    </AppText>
                                    <AppText fontSize={12} fontWeight={400} lineHeight={16} color={colors.inputLabelColor}>
                                        50,00 USDT
                                    </AppText>
                                </AppView>
                                <AppView
                                    flexDirection='row' justifyContent='space-between'
                                >
                                    <AppText fontSize={12} fontWeight={400} lineHeight={16} color={colors.inputLabelColor}>
                                        Receive amount
                                    </AppText>
                                    <AppText fontSize={12} fontWeight={400} lineHeight={16} color={colors.inputLabelColor}>
                                        50,00 USDT
                                    </AppText>
                                </AppView>
                            </AppView>
                        )}

                        <AppView flexDirection='row' justifyContent='space-between'>
                            <AppText fontSize={12} fontWeight={400} lineHeight={16} color={colors.inputLabelColor}>
                                Receive amount
                            </AppText>
                            <AppText fontSize={14} fontWeight={600} lineHeight={16} color={colors.white}>
                                {actionType === 'buy' ? fromValue : toValue || '0'} {actionType === 'buy' ? sellCurrency.asset_symbol : receiveCurrency.asset_symbol}
                            </AppText>
                        </AppView>
                    </AppView>

                    <AppButton
                        title="SUBMIT"
                        width={'auto'}
                        disabled={!isButtonEnabledFinal || loading}
                        backgroundColor={isButtonEnabledFinal && !loading ? colors.buttonPrimary : colors.primaryLightColor}
                        textColor={isButtonEnabledFinal && !loading ? colors.white : colors.buttonDisabledText}
                        fontSize={14}
                        fontWeight={600}
                        onPress={handleSubmit}
                    />
                </AppView>
            </AppView>
        </AppScreen>
    );
};
