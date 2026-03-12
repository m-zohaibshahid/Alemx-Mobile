import React from 'react';
import { View } from 'react-native';
import StarIcon from 'assets/svgs/fillStarIcon.svg';
import EmptyStarIcon from 'assets/svgs/emptyStarIcon.svg';

interface StarRatingProps {
    availableCount: number;
    totalStars?: number;
}

const StarRating = ({ availableCount, totalStars = 5 }: StarRatingProps) => {
    return (
        <View className="flex-row justify-center items-center bg-[#11121C] px-4 py-2 rounded-2xl">
            {[...Array(totalStars)].map((_, i) => (
                <View key={i} className="mx-0.5">
                    {i < availableCount ? (
                        <StarIcon width={19} height={19} color="#FFC700" />
                    ) : (
                        <EmptyStarIcon width={19} height={19} />
                    )}
                </View>
            ))}
        </View>
    );
};

export default StarRating;
