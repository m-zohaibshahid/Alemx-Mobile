import React from 'react';
import { View, Text } from 'react-native';
import TextPrimary from 'components/typography/text-primary';

interface StatCardProps {
    title: string;
    amount: number;
    Icon: React.ComponentType<{
        width?: number;
        height?: number;
        color?: string;
    }>;
    iconColor?: string;
}

const StatCard = ({ title, amount, Icon, iconColor = '#4ADE80' }: StatCardProps) => {
    return (
        <View className='bg-[#1E2033] rounded-[24px] p-5'>
            <View
                className='w-10 h-10 rounded-full items-center justify-center mb-4'
                style={{ backgroundColor: `${iconColor}20` }}
            >
                <Icon width={24} height={24} color={iconColor} />
            </View>
            <TextPrimary className='text-gray-400 text-sm font-inter-regular mb-1'>
                {title}
            </TextPrimary>
            <TextPrimary className='text-white text-2xl font-bold'>
                ${amount.toLocaleString()}
            </TextPrimary>
        </View>
    );
};

export default StatCard;
