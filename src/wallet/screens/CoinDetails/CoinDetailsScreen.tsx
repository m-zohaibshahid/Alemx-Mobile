import { FC, useCallback, useState } from 'react';
import {
  AppScreen,
  AppText,
  AppTouchable,
  AppView
} from '@app/wallet/common/components';
import { RouteProp, useRoute } from '@react-navigation/native';
import { WalletParamList } from '@app/wallet/navigation/types';
import { WalletRoute } from '@app/wallet/navigation/constants';
import { useAppTheme } from '@app/wallet/common/theme';
import { formatNumber } from '@app/wallet/common/utils/number';
import { FlatList, SectionList, View, ScrollView } from 'react-native';
import ReceiveCryptoIcon from 'assets/svgs/wallet/receive_crypto.svg';

type NetworkBalance = {
  id: string;
  name: string;
  symbol: string;
  balance: number;
  balanceUsd: number;
  iconColor: string;
};

type MockTransaction = {
  id: string;
  type: 'Receive' | 'Send';
  method: 'Crypto' | 'Bank';
  from: string;
  amount: number;
  amountUsd: number;
  symbol: string;
  date: string;
};

const MOCK_NETWORKS: Record<string, NetworkBalance[]> = {
  USDT: [
    { id: '1', name: 'TRON', symbol: 'TRC20', balance: 32020.0, balanceUsd: 30555.0, iconColor: '#E94057' },
    { id: '2', name: 'BNB Smart Chain', symbol: 'BEP20', balance: 2000.0, balanceUsd: 2000.0, iconColor: '#F3BA2F' },
    { id: '3', name: 'Avalanche', symbol: 'AVAX', balance: 444.32, balanceUsd: 444.32, iconColor: '#E84142' }
  ],
  ETH: [
    { id: '1', name: 'Ethereum', symbol: 'ERC20', balance: 33002.32, balanceUsd: 226.82, iconColor: '#627EEA' }
  ],
  ALEM: [
    { id: '1', name: 'Alemx Network', symbol: 'ALEM', balance: 94125.78, balanceUsd: 193.24, iconColor: '#E94057' }
  ],
  BTC: [
    { id: '1', name: 'Bitcoin', symbol: 'BTC', balance: 33002.32, balanceUsd: 226.82, iconColor: '#F7931A' }
  ],
  AVAX: [
    { id: '1', name: 'Avalanche', symbol: 'AVAX', balance: 33020.32, balanceUsd: 226.82, iconColor: '#E84142' }
  ]
};

const MOCK_TRANSACTIONS: { title: string; data: MockTransaction[] }[] = [
  {
    title: '01.01.2024',
    data: [
      { id: '1', type: 'Receive', method: 'Crypto', from: 'Thfdv...sdsf3', amount: 1500, amountUsd: 1449.54, symbol: 'USDT', date: '01.01.2024' }
    ]
  },
  {
    title: '29.12.2023',
    data: [
      { id: '2', type: 'Receive', method: 'Crypto', from: 'Thfdv...sdsf3', amount: 1500, amountUsd: 1449.54, symbol: 'USDT', date: '29.12.2023' },
      { id: '3', type: 'Receive', method: 'Crypto', from: 'Thfdv...sdsf3', amount: 1500, amountUsd: 1449.54, symbol: 'USDT', date: '29.12.2023' }
    ]
  },
  {
    title: '27.12.2023',
    data: [
      { id: '4', type: 'Receive', method: 'Crypto', from: 'Thfdv...sdsf3', amount: 1500, amountUsd: 1449.54, symbol: 'USDT', date: '27.12.2023' }
    ]
  }
];

const TabButton: FC<{
  title: string;
  isActive: boolean;
  onPress: () => void;
  isFirst?: boolean;
  isLast?: boolean;
}> = ({ title, isActive, onPress, isFirst, isLast }) => {
  const { colors } = useAppTheme();

  return (
    <AppTouchable
      onPress={onPress}
      paddingVertical={10}
      paddingHorizontal={16}
      borderTopLeftRadius={isFirst ? 6 : 0}
      borderBottomLeftRadius={isFirst ? 6 : 0}
      borderTopRightRadius={isLast ? 6 : 0}
      borderBottomRightRadius={isLast ? 6 : 0}
      backgroundColor={isActive ? '#8B2942' : 'transparent'}>
      <AppText
        textStyle='regular_12_18'
        color={isActive ? colors.white : colors.inputLabelColor}>
        {title}
      </AppText>
    </AppTouchable>
  );
};

const TabsContainer: FC<{
  tabs: string[];
  activeTab: number;
  onTabPress: (index: number) => void;
}> = ({ tabs, activeTab, onTabPress }) => {
  const { colors } = useAppTheme();

  return (
    <View
      style={{
        flexDirection: 'row',
        borderWidth: 1,
        borderColor: colors.inputBorderColor,
        borderRadius: 6,
        alignSelf: 'flex-start'
      }}>
      {tabs.map((tab, index) => (
        <TabButton
          key={tab}
          title={tab}
          isActive={activeTab === index}
          onPress={() => onTabPress(index)}
          isFirst={index === 0}
          isLast={index === tabs.length - 1}
        />
      ))}
    </View>
  );
};

const NetworkItemRow: FC<{ network: NetworkBalance }> = ({ network }) => {
  const { colors } = useAppTheme();

  return (
    <AppView flexDirection='row' alignItems='center' paddingVertical={10}>
      <View
        style={{
          width: 20,
          height: 20,
          borderRadius: 10,
          backgroundColor: network.iconColor,
          alignItems: 'center',
          justifyContent: 'center',
          marginRight: 10
        }}>
        <AppText textStyle='regular_8_16' color='#FFFFFF'>
          {network.symbol.slice(0, 2)}
        </AppText>
      </View>
      <AppView flex={1}>
        <AppText textStyle='regular_14_20'>{network.name}</AppText>
        <AppText textStyle='regular_12_18' color={colors.inputLabelColor}>
          ({network.symbol})
        </AppText>
      </AppView>
      <AppView alignItems='flex-end'>
        <AppText textStyle='regular_14_20'>
          {formatNumber(network.balance, 'decimal', 2, 2)}
        </AppText>
        <AppText textStyle='regular_12_18' color={colors.inputLabelColor}>
          {formatNumber(network.balanceUsd, 'currency', 2, 2)}
        </AppText>
      </AppView>
    </AppView>
  );
};

const TransactionIcon: FC<{ type: 'Receive' | 'Send' }> = ({ type }) => {
  return (
    <View
      style={{
        width: 40,
        height: 40,
        borderRadius: 10,
        backgroundColor: '#2A2D3E',
        borderWidth: 1,
        borderColor: '#3D4155',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
        transform: [{ rotate: type === 'Send' ? '180deg' : '0deg' }]
      }}>
      <ReceiveCryptoIcon width={20} height={20} />
    </View>
  );
};

const TransactionItem: FC<{ transaction: MockTransaction }> = ({ transaction }) => {
  const { colors } = useAppTheme();

  return (
    <AppView
      flexDirection='row'
      alignItems='center'
      paddingVertical={12}
      paddingHorizontal={12}
      backgroundColor={colors.primaryLightColor}
      borderRadius={8}
      marginBottom={8}
      borderWidth={1}
      borderColor={colors.inputBorderColor}>
      <TransactionIcon type={transaction.type} />
      <AppView flex={1}>
        <AppView flexDirection='row' alignItems='center' gap={6}>
          <AppText textStyle='medium_14_20'>{transaction.type}</AppText>
          <View
            style={{
              width: 4,
              height: 4,
              borderRadius: 2,
              backgroundColor: colors.inputLabelColor
            }}
          />
          <AppText textStyle='medium_14_20'>{transaction.method}</AppText>
        </AppView>
        <AppText textStyle='regular_12_18' color={colors.inputLabelColor}>
          From {transaction.from}
        </AppText>
      </AppView>
      <AppView alignItems='flex-end'>
        <AppText textStyle='medium_14_20' color='#4ADE80'>
          +{formatNumber(transaction.amount, 'decimal', 0, 0)} {transaction.symbol}
        </AppText>
        <AppText textStyle='regular_12_18' color={colors.inputLabelColor}>
          ≈{formatNumber(transaction.amountUsd, 'currency', 2, 2)}
        </AppText>
      </AppView>
    </AppView>
  );
};

export const CoinDetailsScreen: FC = () => {
  const {
    params: { item }
  } = useRoute<RouteProp<WalletParamList, WalletRoute.CoinDetails>>();

  const { colors } = useAppTheme();
  const [activeTab, setActiveTab] = useState(0);

  const tabs = ['Deposits', 'Withdrawals', 'Transfer', 'Exchange'];

  const networks = MOCK_NETWORKS[item.symbol] || MOCK_NETWORKS.USDT;

  const renderSectionHeader = useCallback(
    ({ section }: { section: { title: string } }) => (
      <AppText
        textStyle='regular_12_18'
        color={colors.inputLabelColor}
        marginBottom={8}
        marginTop={16}>
        {section.title}
      </AppText>
    ),
    [colors.inputLabelColor]
  );

  const renderTransaction = useCallback(
    ({ item: transaction }: { item: MockTransaction }) => (
      <TransactionItem transaction={transaction} />
    ),
    []
  );

  return (
    <AppScreen noScroll title={item.symbol}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <AppView alignItems='center' paddingVertical={20}>
          <View
            style={{
              width: 60,
              height: 60,
              borderRadius: 30,
              backgroundColor: item.iconBgColor,
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 16
            }}>
            <AppText textStyle='medium_26_32' color='#FFFFFF'>
              {item.symbol.slice(0, 1)}
            </AppText>
          </View>
          <AppText textStyle='medium_26_32'>
            {formatNumber(item.balance, 'decimal', 2, 2)} {item.symbol}
          </AppText>
          <AppText
            textStyle='regular_14_20'
            color={colors.inputLabelColor}
            marginTop={4}>
            {formatNumber(item.balanceUsd, 'currency', 2, 2)}
          </AppText>
        </AppView>

        <AppView
          borderTopWidth={1}
          borderBottomWidth={1}
          borderColor={colors.inputBorderColor}
          paddingVertical={10}
          paddingHorizontal={4}>
          {networks.map(network => (
            <NetworkItemRow key={network.id} network={network} />
          ))}
        </AppView>

        <AppView flex={1} marginTop={20}>
          <AppText textStyle='medium_16_24' marginBottom={16}>
            Transaction history
          </AppText>

          <TabsContainer
            tabs={tabs}
            activeTab={activeTab}
            onTabPress={setActiveTab}
          />

          <AppView marginTop={10}>
            <SectionList
              sections={MOCK_TRANSACTIONS}
              keyExtractor={item => item.id}
              renderItem={renderTransaction}
              renderSectionHeader={renderSectionHeader}
              scrollEnabled={false}
              stickySectionHeadersEnabled={false}
            />
          </AppView>
        </AppView>
      </ScrollView>
    </AppScreen>
  );
};
