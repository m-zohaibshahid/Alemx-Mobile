import React from 'react';
import { View, Text, Platform } from 'react-native';
import { IS_IOS } from 'lib/constants/platform';
import { StoriesType } from 'react-native-story-view';
import UserAvatar from 'components/avatar/user';
// Icon import
import IconButton from 'components/icon-button';
import CrossBtn from 'assets/svgs/close.svg';

interface StoryHeaderProps {
    userStories: StoriesType | undefined;
    onClose: () => void;
    onFollow: () => void;
}

const StoryHeader: React.FC<StoryHeaderProps> = ({
    userStories,
    onClose,
    onFollow,
}) => {
    return (
        <View
            className={`${IS_IOS ? 'top-[16px]' : 'top-[16px]'} 
                w-full flex-row items-center h-11 mt-2 px-4 justify-between`}
        >
            {/* LEFT SIDE */}
            <View className="flex-row items-center max-w-[75%]">
                <UserAvatar
                    category="GRAY"
                    className="w-[28px] h-[28px] rounded-full"
                    source={{ uri: userStories?.profile }}
                />

                <View className="flex-row items-center ml-3">
                    <Text
                        className="font-int-regular text-sm text-lm-primary"
                        numberOfLines={1}
                    >
                        {userStories?.username ?? ''}
                    </Text>

                    <Text className="font-inter ml-2 text-xs text-gray-5">
                        5 hr
                    </Text>
                </View>

                <IconButton
                    onPress={onFollow}
                    className="ml-3 w-[60px] h-7 rounded-xl border border-[#ffffff33] justify-center items-center"
                >
                    <Text className="font-int-regular text-xs text-lm-primary">
                        Follow
                    </Text>
                </IconButton>
            </View>

            {/* RIGHT SIDE */}
            <IconButton onPress={onClose} className="rotate-180">
                <CrossBtn />
            </IconButton>
        </View>
    );
};

export default StoryHeader;
