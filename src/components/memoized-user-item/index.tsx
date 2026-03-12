import React from 'react';
import { TouchableOpacity, Text, View } from 'react-native';
import UserAvatar from 'components/avatar/user';
import { UserCategory } from 'types/common/UserCategorization';
import { SearchedUserType } from 'types/services/user';
// import IconCheck from 'assets/svgs/check.svg';

interface UserItemProps {
    user: SearchedUserType
    onPress: (user: any, save: boolean) => void;
    selectedUsers?: string[]; // array of selected user IDs
}

const MemoizedUserItem = React.memo(({ user, onPress, selectedUsers = [] }: UserItemProps) => {
    const isSelected = selectedUsers.includes(String(user.id));

    return (
        <TouchableOpacity
            className="flex-row items-center py-3 border-b border-gray-2"
            onPress={() => onPress(user, true)}
        >
            <UserAvatar
                category={"GRAY" as UserCategory}
                className="w-12 h-12"
                source={{ uri: user?.profile_photo || '' }}
            />
            <Text className="font-inter text-base font-normal text-lm-primary ml-3 flex-1">
                {user.nickname}
            </Text>

            {/* Show check if selected */}
            {isSelected ? (
                <View className="w-6 h-6 rounded-full border-[2px] border-[#E63855] items-center justify-center">
                    {/* <IconCheck width={12} height={12} color="white" /> */}
                    <View className='w-4 h-4 bg-[#E63855] rounded-[96px]' />
                </View>
            ) : (
                <View className="w-6 h-6 rounded-full border-2 border-gray-5" />
            )}
        </TouchableOpacity>
    );
});

export default MemoizedUserItem;
