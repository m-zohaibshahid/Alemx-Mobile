import React from 'react';
import { ScrollView, TouchableOpacity, View } from 'react-native';
import TextPrimary from 'components/typography/text-primary';
import { SvgProps } from 'react-native-svg';

interface Tab {
    id: string;
    label: string;
    Icon?: React.FC<SvgProps>;
}

interface Props {
    tabs: Tab[];
    activeTab: string;
    onTabPress: (id: string) => void;
    containerClassName?: string;
}

const NotificationTabs = ({ tabs, activeTab, onTabPress, containerClassName }: Props) => {
    return (
        <View className={`py-4 bg-[#181A2A] ${containerClassName}`}>
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: 16 }}
            >
                {tabs.map((tab) => {
                    const isActive = activeTab === tab.id;
                    const { Icon } = tab;

                    return (
                        <TouchableOpacity
                            key={tab.id}
                            onPress={() => onTabPress(tab.id)}
                            className={`flex-row items-center px-4 py-2 mr-2 rounded-xl ${isActive ? 'bg-[#2D2D3A]' : 'bg-transparent border border-[#2D2D3A]'
                                }`}
                        >
                            {Icon && (
                                <View className="mr-2">
                                    <Icon width={16} height={16} color={isActive ? 'white' : '#8E8E93'} />
                                </View>
                            )}
                            <TextPrimary
                                className={`text-sm font-int-medium ${isActive ? 'text-white' : 'text-[#8E8E93]'
                                    }`}
                            >
                                {tab.label}
                            </TextPrimary>
                        </TouchableOpacity>
                    );
                })}
            </ScrollView>
        </View>
    );
};

export default NotificationTabs;
