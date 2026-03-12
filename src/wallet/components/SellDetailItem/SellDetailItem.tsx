import { Image, StyleSheet, TextInput } from "react-native";
import { AppView, AppText, AppTouchable, AppIcon } from "wallet/common/components";
import { useAppTheme } from "wallet/common/theme";
import { formatUsdBalance } from "../AssetItems/AssetItems";
import { SellDetailsItemProps } from "./type";

const SellDetailsItem = ({
    title = 'Sell',
    asset_symbol,
    balance = 0,
    balancePrefix = 'Balance:',
    showMaxButton = false,
    placeholder = '0.00',
    value,
    onInputChange,
    image,
    onCurrencyPress,
    hasError = false,
    onMaxPress,
    price_usd = 0,
}: SellDetailsItemProps) => {

    const { colors } = useAppTheme();

    const borderColor = hasError ? colors.negativeStatus : colors.swapBoxBorderColor;

    const amountInUsd = value && price_usd ? Number(value) * Number(price_usd) : 0;

    const handleInputChange = (text: string) => {
        const numericValue = text.replace(/[^0-9.]/g, '');
        const decimalCount = (numericValue.match(/\./g) || []).length;
        if (decimalCount <= 1 && onInputChange) {
            onInputChange(numericValue);
        }
    };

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
                        {balancePrefix} {balance || 0}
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
                            <>
                                <Image
                                    source={image}
                                    style={{
                                        height: 24,
                                        width: 24,
                                        borderRadius: 24,
                                    }}
                                />
                                <AppText textStyle="regular_14_20">{asset_symbol}</AppText>
                            </>
                        ) : (
                            <AppText marginLeft={10}>- - - - - -</AppText>
                        )}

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
                        ${formatUsdBalance(amountInUsd)}
                    </AppText>
                </AppView>
            </AppView>
        </AppView>
    );
};

export default SellDetailsItem;

const styles = StyleSheet.create({
    valueInput: {
        fontWeight: '700',
        fontSize: 24,
        width: 150,
        textAlign: 'right',
        marginRight: -4,
    },
})

