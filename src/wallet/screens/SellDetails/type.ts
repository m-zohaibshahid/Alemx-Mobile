import { RouteProp } from "@react-navigation/native";
import { ImageSourcePropType } from "react-native";
import { WalletRoute } from "wallet/navigation/constants";
import { WalletParamList } from "wallet/navigation/types";

export interface Asset {
    symbol: string;
    name: string;
    price: number;
    image: ImageSourcePropType | null;
    balance: number;
    asset_symbol: string;
    available_balance: number;
    sellPrice: number;
    price_usd: number;
    actionType: 'buy' | 'sell';
}

export interface SellBoxProps {
    title: string;
    asset_symbol: string;
    balance: number;
    value: string;
    onInputChange: (value: string) => void;
    image: ImageSourcePropType | null;
    onCurrencyPress: () => void;
    hasError: boolean;
    onMaxPress: () => void;
    showMaxButton: boolean;
    price_usd: number;
    
}

export interface SellDetailsScreenProps {
    route: RouteProp<WalletParamList, WalletRoute.SellDetails>;
}

export type ActionType = 'sell' | 'buy';
export type ActiveField = 'from' | 'to';
export type SelectingForBox = 'sell' | 'receive';