import { useEffect, useState } from 'react';

import {
  Dimensions,
  ScrollView,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LineChart } from 'react-native-chart-kit';
import { PieChart } from 'react-native-gifted-charts';

import ScreenHeader from 'components/screen-header';
import LoadingModal from 'components/modals/loading';

import type { MyProfileStackScreenProps } from 'types/navigation';

import usePaidViews from 'services/user/paid-views';
import usePaidViewsDiagrams, {
  FilterPaidViewsDiagramsData,
  PaidViewsDiagramsDate
} from 'services/user/paid-views-diagram';
import usePaidInteractions from 'services/user/paid-interactions';

import MoneyIcon from 'assets/svgs/money.svg';
import EyeIcon from 'assets/svgs/light-eye.svg';
import ArrowIcon from 'assets/svgs/arrow-right.svg';
import ChatsIcon from 'assets/svgs/chats.svg';
import ChatIcon from 'assets/svgs/chat-story.svg';
import ReplyIcon from 'assets/svgs/share-p.svg';

export type ButtonsAttentionData =
  | 'TODAY'
  | 'LAST_WEEK'
  | 'LAST_MONTH'
  | 'LAST_YEAR';

export type ButtonsExportAttentionData =
  | 'Today'
  | 'Last week'
  | 'Last month'
  | 'Last year';

const buttons = ['TODAY', 'LAST_WEEK', 'LAST_MONTH', 'LAST_YEAR'] as const;
const screenWidth = Dimensions.get('window').width;

function AttentionScreen({
  navigation
}: MyProfileStackScreenProps<'EditProfile'>) {
  const [activeTab, setActiveTab] = useState<'vies' | 'interactions'>('vies');
  const [activeBtn, setActiveBtn] = useState<ButtonsAttentionData>(buttons[0]);
  const { data: paidViews } = usePaidViews();
  const {
    data: paidViewsDiagrams,
    refetch: refetchDiagrams,
    isLoading: isLoaddingDiagrams
  } = usePaidViewsDiagrams(activeBtn);
  const {
    data: paidInteractions,
    refetch: refetchInteractions,
    isLoading: isLoadingInteractions
  } = usePaidInteractions(activeBtn);
  const pieData = paidInteractions
    ? [
        {
          value: paidInteractions.percents.replies_total_earned_p,
          color: '#FFC700',
          key: 'Replies'
        },
        {
          value: paidInteractions.percents.comments_total_earned_p,
          color: '#D24B48',
          key: 'Comments'
        },
        {
          value: paidInteractions.percents.shares_total_earned_p,
          color: '#00AB6D',
          key: 'Shares'
        }
      ]
    : [];

  function formatNumberThousands(number: number): string {
    if (number >= 1000) {
      const formattedNumber = (number / 1000).toFixed(1);
      return `${formattedNumber}k`;
    }
    return number.toString();
  }

  function formatNumberWithComma(num: number): string {
    if (num === undefined || num === null) {
      return '';
    }
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  const formatFilterType = (
    filterType: ButtonsAttentionData
  ): ButtonsExportAttentionData => {
    const mapping: Record<typeof filterType, ButtonsExportAttentionData> = {
      TODAY: 'Today',
      LAST_WEEK: 'Last week',
      LAST_MONTH: 'Last month',
      LAST_YEAR: 'Last year'
    };

    return mapping[filterType];
  };

  useEffect(() => {
    activeTab === 'vies' && refetchDiagrams();
    activeTab === 'interactions' && refetchInteractions();
  }, [activeBtn]);

  return (
    <SafeAreaView className='flex-1' edges={['bottom']}>
      {isLoaddingDiagrams || (isLoadingInteractions && <LoadingModal />)}
      <ScreenHeader title='Attention' />
      <View className='flex flex-row w-full px-4 mt-1'>
        <TouchableOpacity
          className={`flex-1 justify-center items-center border-b h-8 ${
            activeTab === 'vies' ? 'border-red-1' : 'border-transparent'
          }`}
          onPress={() => setActiveTab('vies')}>
          <Text
            className={`font-inter text-xs font-normal  ${
              activeTab === 'vies' ? 'opacity-100' : 'opacity-30'
            } text-white`}>
            Paid views
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className={`flex-1 justify-center items-center border-b h-8 ${
            activeTab === 'interactions' ? 'border-red-1' : 'border-transparent'
          }`}
          onPress={() => setActiveTab('interactions')}>
          <Text
            className={`font-inter text-xs font-normal ${
              activeTab === 'interactions' ? 'opacity-100' : 'opacity-30'
            } text-white`}>
            Paid interactions
          </Text>
        </TouchableOpacity>
      </View>
      {activeTab === 'vies' && (
        <View>
          <View className='flex flex-row w-full px-4 mt-6'>
            <View className='flex-1 bg-dm-primary border border-gray-2 rounded-lg p-4'>
              <View className='justify-between flex-row'>
                <Text className='font-inter font-normal text-sm text-gray-5'>
                  Earned
                </Text>
                <MoneyIcon color='white' />
              </View>
              <Text className='font-inter font-semibold text-2xl text-lm-primary mt-4'>
                ${formatNumberWithComma(paidViews?.earned as number)}
              </Text>
            </View>
            <View className='flex-1 bg-dm-primary border border-gray-2 rounded-lg p-4 ml-2'>
              <View className='justify-between flex-row'>
                <Text className='font-inter font-normal text-sm text-gray-5'>
                  Paid content viewed
                </Text>
                <EyeIcon color='white' />
              </View>
              <Text className='font-inter font-semibold text-2xl text-lm-primary mt-4'>
                {formatNumberWithComma(paidViews?.earned as number)}
              </Text>
            </View>
          </View>
          <View className='flex-row mt-8 mx-4'>
            {buttons.map((item, index) => (
              <TouchableOpacity
                key={index}
                onPress={() => setActiveBtn(item)}
                className={`p-2 mr-2 ${
                  activeBtn === item ? 'bg-red-1' : 'bg-dm-primary'
                } rounded`}>
                <Text
                  className={`font-inter font-medium text-xs ${
                    activeBtn === item ? 'text-lm-primary' : 'text-gray-15'
                  }`}>
                  {formatFilterType(item)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <View className='mx-4 mt-6'>
            <ChartComponent
              paidViewsDiagrams={paidViewsDiagrams as PaidViewsDiagramsDate}
              screenWidth={screenWidth}
            />
          </View>
          <View className='mx-4 mt-3'>
            <TouchableOpacity
              className='justify-between flex-row items-center py-6 border-b border-gray-2 px-4'
              onPress={() => navigation.navigate('AdsIntensity')}>
              <Text className='text-gray-5 font-inter font-normal text-sm'>
                Advertisement intensity
              </Text>
              <ArrowIcon color='#5f5f6b' width={20} height={20} />
            </TouchableOpacity>
            <TouchableOpacity
              className='justify-between flex-row items-center py-6 border-b border-gray-2 px-4'
              onPress={() => navigation.navigate('AttentionSettings')}>
              <Text className='text-gray-5 font-inter font-normal text-sm'>
                Paid attention settings
              </Text>
              <ArrowIcon color='#5f5f6b' width={20} height={20} />
            </TouchableOpacity>
          </View>
        </View>
      )}
      {activeTab === 'interactions' && (
        <View>
          <View className='items-center'>
            <View className='flex-row mt-8 mx-4'>
              {buttons.map((item, index) => (
                <TouchableOpacity
                  key={index}
                  onPress={() => setActiveBtn(item)}
                  className={`p-2 mr-2 ${
                    activeBtn === item ? 'bg-red-1' : 'bg-dm-primary'
                  } rounded`}>
                  <Text
                    className={`font-inter font-medium text-xs ${
                      activeBtn === item ? 'text-lm-primary' : 'text-gray-15'
                    }`}>
                    {formatFilterType(item)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          <View className='relative items-center justify-center mt-8'>
            <PieChart
              data={pieData}
              showText
              textColor='black'
              textSize={11}
              radius={150}
              innerRadius={50}
              strokeWidth={2}
              strokeColor='#20233A'
            />
            <View className='absolute w-[230px] h-[230px] items-center justify-center'>
              <View className='w-full h-full p-4 bg-dark-blue-2 rounded-full'>
                <View className='h-full w-full bg-dm-primary rounded-full justify-center items-center'>
                  <Text className='font-inter font-normal text-sm text-gray-5 max-w-[60px] text-center'>
                    Total earned
                  </Text>
                  <Text className='font-inter font-semibold text-2xl text-lm-primary mt-4'>
                    $10,534
                  </Text>
                </View>
              </View>
            </View>
          </View>
          <View className='flex flex-row w-full px-[31px] mt-6'>
            <View className='flex-1 bg-dm-primary border border-gray-2 rounded-lg py-3 items-center flex-col justify-between h-[102px]'>
              <ChatsIcon />
              <Text className='font-inter font-bold text-[19px] text-[#D24B48]'>
                $
                {formatNumberThousands(
                  paidInteractions?.replies_total_earned as number
                )}
              </Text>
              <Text className='font-inter font-normal text-sm text-gray-5'>
                Replies
              </Text>
            </View>
            <View className='flex-1 bg-dm-primary border border-gray-2 rounded-lg py-3 items-center flex-col justify-between h-[102px] ml-[10px]'>
              <ChatIcon width={22} height={22} />
              <Text className='font-inter font-bold text-[19px] text-[#FFC700]'>
                {formatNumberWithComma(
                  paidInteractions?.comments_total_earned as number
                )}
              </Text>
              <Text className='font-inter font-normal text-sm text-gray-5'>
                Comments
              </Text>
            </View>
            <View className='flex-1 bg-dm-primary border border-gray-2 rounded-lg py-3 items-center flex-col justify-between h-[102px] ml-[10px]'>
              <ReplyIcon color='white' />
              <Text className='font-inter font-bold text-[19px] text-[#00AB6D]'>
                $
                {formatNumberThousands(
                  paidInteractions?.shares_total_earned as number
                )}
              </Text>
              <Text className='font-inter font-normal text-sm text-gray-5'>
                Shares
              </Text>
            </View>
          </View>
          <View className='mx-4 mt-3'>
            <TouchableOpacity
              className='justify-between flex-row items-center py-6 border-b border-gray-2 px-4'
              onPress={() => navigation.navigate('AttentionPrice')}>
              <Text className='text-gray-5 font-inter font-normal text-sm'>
                Set attention price
              </Text>
              <ArrowIcon color='#5f5f6b' width={20} height={20} />
            </TouchableOpacity>
            <TouchableOpacity
              className='justify-between flex-row items-center py-6 border-b border-gray-2 px-4'
              onPress={() => navigation.navigate('TransactionHistory')}>
              <Text className='text-gray-5 font-inter font-normal text-sm'>
                Transaction history
              </Text>
              <ArrowIcon color='#5f5f6b' width={20} height={20} />
            </TouchableOpacity>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const ChartComponent = ({
  paidViewsDiagrams,
  screenWidth
}: {
  paidViewsDiagrams: PaidViewsDiagramsDate;
  screenWidth: number;
}) => {
  if (!paidViewsDiagrams || !paidViewsDiagrams.data) {
    return <></>;
  }

  const formatLabel = (timestamp: Date, filterType: string) => {
    const date = new Date(timestamp);

    if (filterType === 'TODAY') {
      return `${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`;
    }

    if (filterType === 'LAST_WEEK' || filterType === 'LAST_MONTH') {
      return `${String(date.getDate()).padStart(2, '0')}/${String(
        date.getMonth() + 1
      ).padStart(2, '0')}`;
    }

    if (filterType === 'LAST_YEAR') {
      return `${String(date.getMonth() + 1).padStart(2, '0')}`;
    }

    return timestamp;
  };

  const formatDataForChart = (
    data: FilterPaidViewsDiagramsData,
    filterType: string
  ) => {
    const labels = Object.keys(data).map(key => formatLabel(key, filterType));
    const values = Object.values(data);

    return {
      labels,
      datasets: [{ data: values }]
    };
  };

  const filterType = paidViewsDiagrams.filter_type || 'TODAY';
  const chartData = formatDataForChart(paidViewsDiagrams.data, filterType);

  const chartWidth = Math.max(screenWidth, chartData.labels.length * 50);

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <LineChart
        data={chartData}
        width={chartWidth}
        height={220}
        yAxisLabel='$'
        chartConfig={{
          backgroundColor: '#000',
          backgroundGradientFrom: '#191b2b',
          backgroundGradientTo: '#191b2b',
          color: () => '#4C8EF0',
          strokeWidth: 3,
          propsForBackgroundLines: {
            stroke: 'transparent'
          },
          labelColor: () => '#ffffff99'
        }}
        withDots={false}
        bezier
        style={{ marginVertical: 8, borderRadius: 10 }}
      />
    </ScrollView>
  );
};

export default AttentionScreen;
