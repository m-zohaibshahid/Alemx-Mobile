import React from 'react';
import { ScrollView, TouchableOpacity, View } from 'react-native';
import TextPrimary from 'components/typography/text-primary';
import { TRANSACTION_CATEGORIES } from '../data';
import { SvgProps } from 'react-native-svg';

interface TransactionTabsProps {
    activeTab: string;
    onTabChange: (id: string) => void;
}

const TransactionTabs: React.FC<TransactionTabsProps> = ({ activeTab, onTabChange }) => {
    return (
        <View className="h-[60px] flex-none">
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: 16, alignItems: 'center' }}
            >
                {TRANSACTION_CATEGORIES.map((cat) => {
                    const isActive = activeTab === cat.id;
                    const Icon = cat.icon as React.FC<SvgProps> | undefined;

                    return (
                        <TouchableOpacity
                            key={cat.id}
                            onPress={() => onTabChange(cat.id)}
                            activeOpacity={0.7}
                            className={`flex-row items-center px-4 py-2.5 rounded-full mr-2 ${isActive ? 'bg-[#2E3246]' : 'bg-[#181A2A]'
                                }`}
                        >
                            {Icon && (
                                <View className="mr-2">
                                    <Icon width={14} height={14} color={isActive ? 'white' : '#9CA3AF'} />
                                </View>
                            )}
                            <TextPrimary
                                className={`text-[13px] font-medium ${isActive ? 'text-white' : 'text-gray-400'
                                    }`}
                            >
                                {cat.title}
                            </TextPrimary>
                        </TouchableOpacity>
                    );
                })}
            </ScrollView>
        </View>
    );
};

export default TransactionTabs;
