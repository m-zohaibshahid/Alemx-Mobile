import React from 'react';
import { View } from 'react-native';
import TextPrimary from 'components/typography/text-primary';
import ToggleSwitch from 'components/toggle-switch';
import { SvgProps } from 'react-native-svg';

interface Props {
    Icon: React.FC<SvgProps>;
    title: string;
    description: string;
    isEnabled: boolean;
    onToggle: (value: boolean) => void;
}

const SettingToggle = ({ Icon, title, description, isEnabled, onToggle }: Props) => {
    return (
        <View className="flex-row items-start py-5 px-4 border-b border-[#2D2D3A]">
            <View className="w-8 mt-1">
                <Icon width={24} height={24} color="white" />
            </View>

            <View className="flex-1 ml-2 mr-4">
                <TextPrimary className="text-white text-base font-int-semibold">
                    {title}
                </TextPrimary>
                <TextPrimary className="text-[#8E8E93] text-sm mt-1 leading-5">
                    {description}
                </TextPrimary>
            </View>

            <ToggleSwitch
                value={isEnabled}
                onToggle={() => onToggle(!isEnabled)}
            />
        </View>
    );
};

export default SettingToggle;
