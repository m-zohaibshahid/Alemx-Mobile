import { Source } from 'react-native-fast-image';
import { lineDataItem } from 'react-native-gifted-charts';

export type WalletAssetType = {
  id: string;
  name: string;
  shortName: string;
  value: string;
  currency: string,
  priceChange: {
    type: string,
    value: string;
    percentage: number,
  },
  imageUrl: Source;
  chartData: lineDataItem[],
};

export const WALLET_ASSETS_DATA: WalletAssetType[] = [
  {
    id: '0',
    name: 'Alemx',
    shortName: 'seconds',
    value: '3,176.36',
    currency: '',
    priceChange: {
      type: 'up',
      value: '27.42',
      percentage: 0.99,
    },
    imageUrl: require('assets/images/logo-token.jpeg'),
    chartData: [
      { value: 0 },
      { value: 10 },
      { value: 20 },
      { value: 18 },
      { value: 25 },
      { value: 40 },
      { value: 50 },
      { value: 54 },
      { value: 85 },
      { value: 90 },
      { value: 85 },
      { value: 95 },
      { value: 100 },
    ],
  },
];
