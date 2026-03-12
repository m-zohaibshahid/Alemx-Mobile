import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import UserAvatar from 'components/avatar/user';
import TextPrimary from 'components/typography/text-primary';
import StarIcon from 'assets/svgs/fillStarIcon.svg';
import DotsIcon from 'assets/svgs/dots-horizontal.svg';
import ArrowRightIcon from 'assets/svgs/arrow-right.svg';

interface StarUserItemProps {
    nickname: string;
    photo: string;
    category: string;
    userId: string;
    isSearchResult?: boolean;
    showForward?: boolean;
    showStarBadge?: boolean;
    onActionPress: (event?: any) => void;
    onPress?: () => void;
}

const StarUserItem = ({
    nickname,
    photo,
    category,
    showForward = false,
    showStarBadge = false,
    isSearchResult = false,
    onActionPress,
    onPress
}: StarUserItemProps) => {
    return (
        <>
            <TouchableOpacity
                className="flex-row items-center py-4 px-5 border-b border-[#FFFFFF05]"
                onPress={onPress}
                activeOpacity={0.7}
                disabled={!onPress}
            >
                <UserAvatar
                    category="GRAY"
                    className="w-12 h-12"
                    source={{ uri: photo }}
                />
                <View className="flex-1 ml-4">
                    <View className="flex-row items-center">
                        <TextPrimary className="text-base font-semibold mr-2 text-white">
                            {nickname}
                        </TextPrimary>
                        {showStarBadge && <StarIcon width={12} height={12} color="#FFC700" />}
                    </View>
                    <TextPrimary className="text-[#FFFFFF66] text-sm mt-0.5">
                        {category}
                    </TextPrimary>
                </View>
                <View>
                    {isSearchResult ? (
                        <TouchableOpacity
                            onPress={onActionPress}
                            className="bg-[#FFC70022] px-3 py-1.5 rounded-lg border border-[#FFC70044]"
                        >
                            <TextPrimary className="text-[#FFC700] text-xs font-bold">Star</TextPrimary>
                        </TouchableOpacity>
                    ) : (
                        showForward ? (
                            <TouchableOpacity onPress={onActionPress}>
                                <ArrowRightIcon width={24} height={24} color="#FFFFFF66" />
                            </TouchableOpacity>
                        ) : (
                            <TouchableOpacity onPress={onActionPress}>
                                <DotsIcon width={20} height={20} color="#FFFFFF66" />
                            </TouchableOpacity>
                        )
                    )}
                </View>
            </TouchableOpacity>
        </>
    );
};

export default StarUserItem;
