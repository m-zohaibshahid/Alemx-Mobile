import { ImageSourcePropType } from "react-native";

export interface SellDetailsItemProps {
    title?: string;
    currency?: string;
    balance?: number;
    balancePrefix?: string;
    showMaxButton?: boolean;
    placeholder?: string;
    value: string;
    onInputChange?: (text: string) => void;
    image?: ImageSourcePropType | null;
    onCurrencyPress?: () => void;
    hasError?: boolean;
    onMaxPress?: () => void;
    asset_symbol?: string;
    price_usd?: number;
    actionType?: 'buy' | 'sell';
}
