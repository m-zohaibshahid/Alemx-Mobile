import React from 'react';
import { View } from 'react-native';
import TextPrimary from 'components/typography/text-primary';
import UserAvatar from 'components/avatar/user';

interface TransactionItemProps {
    name: string;
    avatar: string;
    duration: string;
    amount: number;
}

const TransactionItem: React.FC<TransactionItemProps> = ({
    name,
    avatar,
    duration,
    amount
}) => {
    return (
        <View className="flex-row items-center py-4 px-5">
            <UserAvatar
                category="GRAY"
                source={{ uri: avatar }}
                className="w-10 h-10 mr-3"
            />

            <View className="flex-1 flex-row items-center justify-between">
                <TextPrimary className="text-white text-[15px] font-medium flex-1 mr-2" numberOfLines={1}>
                    {name}
                </TextPrimary>

                <View className="flex-row items-center">
                    <TextPrimary className="text-gray-400 text-[15px] text-right min-w-[45px] mr-4">
                        {duration}
                    </TextPrimary>
                    <TextPrimary className="text-white text-[15px] font-medium text-right min-w-[50px]">
                        ${amount.toFixed(2).replace(/\.00$/, '')}
                    </TextPrimary>
                </View>
            </View>
        </View>
    );
};

export default TransactionItem;
