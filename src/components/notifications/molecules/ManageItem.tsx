import React from 'react';
import { TouchableOpacity, View } from 'react-native';
import TextPrimary from 'components/typography/text-primary';
import ChevronRight from 'assets/svgs/arrow-right.svg';
import { SvgProps } from 'react-native-svg';

interface Props {
    Icon: React.FC<SvgProps>;
    label: string;
    onPress?: () => void;
}

const ManageItem = ({ Icon, label, onPress }: Props) => {
    return (
        <TouchableOpacity
            onPress={onPress}
            className="flex-row items-center justify-between py-4 px-4 border-b border-[#2D2D3A]"
        >
            <View className="flex-row items-center">
                <View className="w-8">
                    <Icon width={24} height={24} color="white" />
                </View>
                <TextPrimary className="text-white text-base font-int-medium ml-2">
                    {label}
                </TextPrimary>
            </View>
            <ChevronRight width={20} height={20} color="#8E8E93" />
        </TouchableOpacity>
    );
};

export default ManageItem;
