import React from 'react';
import { View, Image, TouchableOpacity } from 'react-native';
import TextPrimary from 'components/typography/text-primary';
import TextSecondary from 'components/typography/text-secondary';
import ForwardArrow from 'assets/svgs/arrow-right-icon.svg';
import { COLORS } from 'lib/colors';

interface StarUserItemProps {
    type: 'my-stars' | 'received-stars';
    user?: {
        id: string;
        name: string;
        title: string;
        imageUrl: string;
        isStarred: boolean;
        starCount?: number;
    };
    star?: {
        id: string;
        user: {
            id: string;
            name: string;
            title: string;
            imageUrl: string;
            isStarred: boolean;
        };
    };
    onPress: (userId: string) => void;
}

const StarUserItem = React.memo<StarUserItemProps>(({ type, user, star, onPress }) => {
   
    const userData = type === 'my-stars' ? user : star?.user;
    const userId = type === 'my-stars' ? user?.id : star?.user.id;

    if (!userData || !userId) return null;

    return (
        <TouchableOpacity
            onPress={() => onPress(userId)}
            className="flex-row items-center justify-between py-3"
            activeOpacity={0.7}
        >
            <View className="flex-row items-center flex-1">
                <Image
                    source={{ uri: userData.imageUrl }}
                    className="w-12 h-12 rounded-full mr-3"
                />
                <View className="flex-1">
                    <View className="flex-row items-center mb-1">
                        <TextPrimary className="text-base mr-2">
                            {userData.name}
                        </TextPrimary>
                        {userData.isStarred && (
                            <TextPrimary className="text-yellow-500 text-lg">⭐</TextPrimary>
                        )}
                    </View>
                    <TextSecondary className="text-sm">
                        {userData.title}
                    </TextSecondary>
                </View>
            </View>
            <ForwardArrow width={20} height={20} color={COLORS.black20} />
        </TouchableOpacity>
    );
});

StarUserItem.displayName = 'StarUserItem';

export default StarUserItem;
