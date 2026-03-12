import { AppIcon, AppScreen, AppText, AppTouchable, AppView } from '@app/walletFeature/wallet/common/components';
import { useAppTheme } from '@app/walletFeature/wallet/common/theme';
import { Image, ImageSourcePropType, StyleSheet, TextInput } from 'react-native';
import { useEffect, useState } from 'react';
import { formatNumber } from '@app/walletFeature/wallet/common/utils/number';
import { AppButton } from 'walletFeature/wallet/common/components/AppButton/AppButton';
import { RouteProp, useNavigation } from '@react-navigation/native';
import { WalletParamList } from 'walletFeature/wallet/navigation/types';
import { WalletRoute } from 'walletFeature/wallet/navigation/constants';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Toast from 'react-native-toast-message';

const styles = StyleSheet.create({
    valueInput: {
        fontWeight: '700',
        fontSize: 24,
        width: 150,
        textAlign: 'right',
        marginRight: -4,
    },
});

interface SellDetailsItemProps {
    title?: string;
    currency?: string;
    balance?: number;
    balancePrefix?: string;
    showMaxButton?: boolean;
    placeholder?: string;
    value?: string;
    onInputChange?: (text: string) => void;
    image?: ImageSourcePropType;
    onCurrencyPress?: () => void;
    hasError?: boolean;
    onMaxPress?: () => void;
}

interface SellDetailsScreenProps {
    route: RouteProp<WalletParamList, WalletRoute.SellDetails>;
}

interface Asset {
    symbol: string;
    name: string;
    price: number;
    image: ImageSourcePropType;
}

const SellDetailsItem = ({
    title = "Sell",
    currency = "USDT",
    balance = 23134.2342,
    balancePrefix = "Balance:",
    showMaxButton = false,
    placeholder = "0.00",
    value = '',
    onInputChange,
    image,
    onCurrencyPress,
    hasError = false,
    onMaxPress,
}: SellDetailsItemProps) => {
    const { colors } = useAppTheme();

    const handleInputChange = (text: string) => {
        const numericValue = text.replace(/[^0-9.]/g, '');
        const decimalCount = (numericValue.match(/\./g) || []).length;
        if (decimalCount <= 1 && onInputChange) {
            onInputChange(numericValue);
        }
    };

    const borderColor = hasError ? colors.negativeStatus : colors.swapBoxBorderColor;

    return (
        <AppView
            padding={16}
            height={130}
            width="100%"
            justifyContent="space-between"
            borderRadius={16}
            borderWidth={1}
            borderColor={borderColor}
        >
            <AppView flexDirection="row" justifyContent="space-between" alignItems='center'>
                <AppText color={colors.inputLabelColor}>{title}</AppText>
                <AppView flexDirection="row" alignItems="center" gap={8}>
                    <AppText color={colors.inputLabelColor}>
                        {balancePrefix} {formatNumber(balance)}
                    </AppText>
                    {showMaxButton && (
                        <AppTouchable onPress={() => onMaxPress?.()}>
                            <AppText color={colors.buttonPrimary} fontSize={12}>MAX</AppText>
                        </AppTouchable>
                    )}

                </AppView>
            </AppView>

            <AppView flexDirection="row" justifyContent="space-between" gap={12} alignItems='center'>
                <AppTouchable
                    borderRadius={8}
                    borderWidth={1}
                    borderColor={colors.inputBorderColor}
                    height={40}
                    width={130}
                    alignItems="center"
                    justifyContent="space-between"
                    flexDirection="row"
                    paddingHorizontal={14}
                    paddingVertical={8}
                    onPress={onCurrencyPress}
                >
                    <AppView flexDirection="row" alignItems="center" gap={8}>
                        {image ? (
                            <Image
                                source={image}
                                style={{
                                    height: 24,
                                    width: 24,
                                    borderRadius: 24,
                                }}
                            />
                        ) : (
                            <AppView
                                height={24}
                                width={24}
                                borderRadius={24}
                                backgroundColor={colors.buttonPrimary}
                            />
                        )}
                        <AppText textStyle="regular_14_20">{currency}</AppText>
                    </AppView>
                    <AppIcon name="DropDownSvg" color={colors.white} />
                </AppTouchable>

                <AppView justifyContent='flex-end'>
                    <TextInput
                        keyboardType="numeric"
                        onChangeText={handleInputChange}
                        value={value}
                        placeholder={placeholder}
                        placeholderTextColor={colors.inputLabelColor}
                        style={[
                            styles.valueInput,
                            { color: value ? colors.white : colors.inputLabelColor }
                        ]}
                    />
                    <AppText color={colors.inputLabelColor} textAlign="right">
                        $0.00
                    </AppText>
                </AppView>
            </AppView>
        </AppView>
    );
};

export const SellDetailsScreen = ({ route }: SellDetailsScreenProps) => {
    const { colors } = useAppTheme();
    const [isSwapped, setIsSwapped] = useState(false);
    const [fromValue, setFromValue] = useState('');
    const [toValue, setToValue] = useState('');
    const [showMax, setShowMax] = useState(true);

    const [sellCurrency, setSellCurrency] = useState<Asset>({
        symbol: 'USDT',
        name: 'Tether',
        price: 33020.32,
        image: require('assets/images/teth.png'),
    });

    const handleMaxPress = () => {
        handleSwap();
        setFromValue(receiveCurrency.price.toString());
        setToValue(sellCurrency.price.toString());
    };

    const [receiveCurrency, setReceiveCurrency] = useState<Asset>({
        symbol: 'USD',
        name: 'USD',
        price: 5000.50,
        image: require('assets/images/dollar.png'),
    });

    const isFromValueValid = parseFloat(fromValue || '0') <= sellCurrency.price;
    const isToValueValid = parseFloat(toValue || '0') <= receiveCurrency.price;

    const isButtonEnabledFinal = isFromValueValid && isToValueValid && fromValue !== '' && toValue !== '';

    const navigation = useNavigation<NativeStackNavigationProp<WalletParamList>>();

    const handleSelectSellCurrency = () => {
        navigation.navigate(WalletRoute.Sell, {
            selectingForBox: 'sell'
        });
    };

    const handleSelectReceiveCurrency = () => {
        navigation.navigate(WalletRoute.Sell, {
            selectingForBox: 'receive'
        });
    };

    useEffect(() => {
        if (route.params?.asset && route.params?.selectingForBox) {
            if (route.params.selectingForBox === 'sell') {
                setSellCurrency(route.params.asset);
            } else if (route.params.selectingForBox === 'receive') {
                setReceiveCurrency(route.params.asset);
            }
        }
    }, [route.params?.asset, route.params?.selectingForBox]);

    const handleSwap = () => {
        const tempCurrency = sellCurrency;
        setSellCurrency(receiveCurrency);
        setReceiveCurrency(tempCurrency);
        const tempValue = fromValue;
        setFromValue(toValue);
        setToValue(tempValue);

        setIsSwapped(!isSwapped);
    };

    const boxes = [
        {
            title: isSwapped ? "Receive" : "Sell",
            currency: sellCurrency.symbol,
            balance: sellCurrency.price,
            value: fromValue,
            onInputChange: setFromValue,
            image: sellCurrency.image,
            onCurrencyPress: handleSelectSellCurrency,
            hasError: !isFromValueValid,
            onMaxPress: handleMaxPress,
            showMaxButton: false,
        },
        {
            title: isSwapped ? "Sell" : "Receive",
            currency: receiveCurrency.symbol,
            balance: receiveCurrency.price,
            value: toValue,
            onInputChange: setToValue,
            image: receiveCurrency.image,
            onCurrencyPress: handleSelectReceiveCurrency,
            hasError: !isToValueValid,
            onMaxPress: handleMaxPress,
            showMaxButton: false,
        },
    ];

    boxes.forEach(box => {
        box.showMaxButton = box.title === "Sell";
    });

    const isAlemSell = sellCurrency.name === "Alemx";

    const handleSubmit = () => {
        if (!isButtonEnabledFinal) return;

        Toast.show({
            type: 'success',
            text1: 'You’ve just successfully deposited',
            text2: '3.5 ETH to your account.',
            position: 'top',
            visibilityTime: 5000,
        });

        navigation.navigate(WalletRoute.Wallet);
    }

    return (
        <AppScreen title="Sell">
            <AppView flex={1} justifyContent='space-between' flexDirection='column'>
                <AppView gap={12} position="relative">
                    {boxes.map((box, index) => (
                        <SellDetailsItem key={index} {...box} />
                    ))}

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
                        <AppIcon name={isSwapped ? 'SvgArrowUp' : 'SvgArrow'} color={colors.white} />
                    </AppTouchable>


                </AppView>

                <AppView marginBottom={20} flexDirection='column' gap={16}>
                    <AppView flexDirection='column' gap={6}>
                        <AppView flexDirection='row' justifyContent='space-between'>
                            <AppText fontSize={12} fontWeight={400} lineHeight={16} color={colors.inputLabelColor}>
                                Network fee
                            </AppText>
                            <AppText fontSize={12} fontWeight={400} lineHeight={16} color={colors.white}>
                                1.00 {boxes[1].currency}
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
                                0.0 {boxes[1].currency}
                            </AppText>
                        </AppView>
                    </AppView>

                    <AppButton
                        title="SUBMIT"
                        width={'auto'}
                        disabled={!isButtonEnabledFinal}
                        backgroundColor={isButtonEnabledFinal ? colors.buttonPrimary : colors.primaryLightColor}
                        textColor={isButtonEnabledFinal ? colors.white : colors.buttonDisabledText}
                        fontSize={14}
                        fontWeight={600}
                        onPress={handleSubmit}
                    />
                </AppView>
            </AppView>
        </AppScreen>
    );
};
