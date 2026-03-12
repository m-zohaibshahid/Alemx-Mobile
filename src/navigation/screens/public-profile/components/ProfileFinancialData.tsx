import React, { memo, useState, useCallback, useMemo } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import TextPrimary from 'components/typography/text-primary';
import Skeleton from 'components/skeleton';
interface ProfileFinancialDataProps {
  isLoading: boolean;
  showTotalEarned: boolean;
  showBalance: boolean;
  showLastMonthProfit: boolean;
  allTimeProfit?: string | number | null;
  balanceUsd?: string | number | null;
  monthlyEarning?: string | number | null;
  formatTwoDecimals: (value?: string | number | null) => string;
}

const ProfileFinancialData = memo<ProfileFinancialDataProps>(({
  isLoading,
  showTotalEarned,
  showBalance,
  showLastMonthProfit,
  allTimeProfit,
  balanceUsd,
  monthlyEarning,
  formatTwoDecimals
}) => {
  // State to track which values are clicked/shown
  const [shownValues, setShownValues] = useState<{
    allTimeProfit: boolean;
    balance: boolean;
    monthlyEarning: boolean;
  }>({
    allTimeProfit: false,
    balance: false,
    monthlyEarning: false
  });

  // Format number with k, m symbols (e.g., 804000 -> $804k, 1400000 -> $1.4m)
  const formatWithSymbol = useCallback((value: string | number | null | undefined): string => {
    if (value === null || value === undefined) {
      return '$0';
    }

    const num = Number(value);
    if (!isFinite(num) || num === 0) {
      return '$0';
    }

    if (num >= 1000000) {
      // Millions
      const millions = num / 1000000;
      if (millions >= 10) {
        return `$${millions.toFixed(0)}m`;
      }
      return `$${millions.toFixed(1)}m`;
    } else if (num >= 1000) {
      // Thousands
      const thousands = num / 1000;
      if (thousands >= 10) {
        return `$${thousands.toFixed(0)}k`;
      }
      return `$${thousands.toFixed(1)}k`;
    } else {
      // Less than 1000, show with 2 decimals
      return `$${num.toFixed(3)}`;
    }
  }, []);

  // Toggle visibility handlers
  const toggleAllTimeProfit = useCallback(() => {
    setShownValues(prev => ({ ...prev, allTimeProfit: !prev.allTimeProfit }));
  }, []);

  const toggleBalance = useCallback(() => {
    setShownValues(prev => ({ ...prev, balance: !prev.balance }));
  }, []);

  const toggleMonthlyEarning = useCallback(() => {
    setShownValues(prev => ({ ...prev, monthlyEarning: !prev.monthlyEarning }));
  }, []);

  // Get display values - always allow clicking, but respect privacy settings for initial state
  const allTimeProfitDisplay = useMemo(() => {
    // If user hasn't clicked, show ***** by default
    if (!shownValues.allTimeProfit) return '*****';
    // If clicked, show formatted value
    return formatWithSymbol(allTimeProfit);
  }, [shownValues.allTimeProfit, allTimeProfit, formatWithSymbol]);

  const balanceDisplay = useMemo(() => {
    // If user hasn't clicked, show ***** by default
    if (!shownValues.balance) return '*****';
    // If clicked, show formatted value
    return formatWithSymbol(balanceUsd);
  }, [shownValues.balance, balanceUsd, formatWithSymbol]);

  const monthlyEarningDisplay = useMemo(() => {
    // If user hasn't clicked, show ***** by default
    if (!shownValues.monthlyEarning) return '*****';
    // If clicked, show formatted value
    return formatWithSymbol(monthlyEarning);
  }, [shownValues.monthlyEarning, monthlyEarning, formatWithSymbol]);

  return (
    <View className='mx-4 flex-row items-center justify-between mt-8 px-2'>
      <View className='flex-1 items-center'>
        <Text className='font-int-regular text-[11px] text-[#FFFFFF99] mb-[4px]'>
          All time profit
        </Text>
        {isLoading ? (
          <Skeleton width={60} height={22} borderRadius={6} />
        ) : (
          <TouchableOpacity
            onPress={toggleAllTimeProfit}
            activeOpacity={0.7}
          >
            <Text className='font-int-bold text-[18px] text-white leading-6'>
              {allTimeProfitDisplay}
            </Text>
          </TouchableOpacity>
        )}
      </View>
      <View className='flex-1 items-center'>
        <Text className='font-int-regular text-[11px] text-[#FFFFFF99] mb-[4px]'>
          Balance
        </Text>
        {isLoading ? (
          <Skeleton width={60} height={22} borderRadius={6} />
        ) : (
          <TouchableOpacity
            onPress={toggleBalance}
            activeOpacity={0.7}
          >
            <Text className='font-int-bold text-[18px] text-white leading-6'>
              {balanceDisplay}
            </Text>
          </TouchableOpacity>
        )}
      </View>
      <View className='flex-1 items-center'>
        <Text className='font-int-regular text-[11px] text-[#FFFFFF99] mb-[4px]'>
          Monthly earnings
        </Text>
        {isLoading ? (
          <Skeleton width={60} height={22} borderRadius={6} />
        ) : (
          <TouchableOpacity
            onPress={toggleMonthlyEarning}
            activeOpacity={0.7}
          >
            <Text className='font-int-bold text-[18px] text-white leading-6'>
              {monthlyEarningDisplay}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
});

ProfileFinancialData.displayName = 'ProfileFinancialData';

export default ProfileFinancialData;

