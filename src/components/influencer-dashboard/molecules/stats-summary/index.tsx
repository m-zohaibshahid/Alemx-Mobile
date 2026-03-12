import React from 'react';
import { View, Text } from 'react-native';

interface StatsSummaryProps {
    total: number | string | undefined;
    change: string | number | undefined;
    isPositive?: boolean;
    period: 'month' | 'year' | string;
    showCurrency?: boolean;
    compareLabel?: string;
}

const StatsSummary: React.FC<StatsSummaryProps> = ({
    total,
    change,
    period,
    showCurrency = false,
    compareLabel,
}) => {
    return (
        <View className="px-6 mt-5 mb-5 items-center">
            <Text className="text-white text-[32px] font-semibold">
                {showCurrency ? '$' : ''}
                {total}
            </Text>

            <View className="flex-row items-center mt-[4px]">
                <Text
                    className={`text-base font-inter-medium ${change >= 0 ? 'text-[#4ADE80]' : 'text-[#FF3F5F]'}`}
                >
                    {`${change}%`}
                </Text>

                <Text className="text-gray-400 text-base font-inter-medium ml-1">
                    {compareLabel ? compareLabel : `vs. last ${period}`}
                </Text>
            </View>
        </View>
    );
};

export default StatsSummary;
