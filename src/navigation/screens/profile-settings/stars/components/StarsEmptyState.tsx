import React from 'react';
import { View, TouchableOpacity, Dimensions } from 'react-native';
import TextPrimary from 'components/typography/text-primary';
import StarRating from './StarRating';
import Skeleton from 'components/skeleton';

interface StarsEmptyStateProps {
    onGiveStarPress: () => void;
    availableCount: number;
    isLoading?: boolean;
}

const StarsEmptyState = ({ onGiveStarPress, availableCount, isLoading = false }: StarsEmptyStateProps) => {
    const containerWidth = Dimensions.get('window').width - 80;

    if (isLoading) {
        return (
            <View className="flex-1 items-center justify-center px-10 pb-20">
                <View className="mb-8">
                    <Skeleton width={160} height={24} borderRadius={12} />
                </View>

                <Skeleton width={containerWidth} height={30} borderRadius={8} />
                <View style={{ height: 12 }} />
                <Skeleton width={containerWidth - 40} height={18} borderRadius={6} />

                <TouchableOpacity
                    onPress={onGiveStarPress}
                    activeOpacity={0.8}
                    style={{ marginTop: 32, backgroundColor: '#20233b', paddingVertical: 12, paddingHorizontal: 32, borderRadius: 16 }}
                >
                    <Skeleton width={120} height={20} borderRadius={8} />
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <View className="flex-1 items-center justify-center px-10 pb-20">
            <View className="mb-8">
                <StarRating availableCount={availableCount} />
            </View>
            <TextPrimary className="text-2xl font-bold text-center text-white">
                You got {availableCount} stars!
            </TextPrimary>
            <TextPrimary className="text-[#FFFFFF99] text-center mt-3 text-base">
                Use them to support creators you believe in.
            </TextPrimary>
            <TouchableOpacity
                onPress={onGiveStarPress}
                className="mt-12 bg-[#20233b] px-10 py-4 rounded-2xl w-full max-w-[240px] items-center"
            >
                <TextPrimary className="text-white font-semibold text-base">Give a star</TextPrimary>
            </TouchableOpacity>
        </View>
    );
};

export default StarsEmptyState;
