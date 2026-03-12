import React from 'react';
import { View } from 'react-native';
import TextPrimary from 'components/typography/text-primary';
import ToggleSwitch from 'components/toggle-switch';
import { SvgProps } from 'react-native-svg';

interface Props {
    Icon: React.FC<SvgProps>;
    title: string;
    isEnabled: boolean;
    onToggle: (value: boolean) => void;
    disabled?: boolean;
}

const SubSettingToggle = ({ Icon, title, isEnabled, onToggle, disabled }: Props) => {
    return (
        <View className={`flex-row items-center py-4 px-4 border-b border-[#2D2D3A] ${disabled ? 'opacity-50' : ''}`}>
            <View className="w-8">
                <Icon width={24} height={24} color={disabled ? "#8E8E93" : "white"} />
            </View>

            <View className="flex-1 ml-2 mr-4">
                <TextPrimary className={`text-base font-int-medium ${disabled ? 'text-[#8E8E93]' : 'text-white'}`}>
                    {title}
                </TextPrimary>
            </View>

            <ToggleSwitch
                value={isEnabled}
                onToggle={() => onToggle(!isEnabled)}
                disabled={disabled}
            />
        </View>
    );
};

export default SubSettingToggle;
