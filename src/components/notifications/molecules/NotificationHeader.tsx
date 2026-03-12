import React from 'react';
import { View } from 'react-native';
import IconButton from 'components/icon-button';
import TextPrimary from 'components/typography/text-primary';
import ArrowIcon from 'assets/svgs/backArrowIcon.svg';
import SettingIcon from 'assets/svgs/notificationIcon.svg';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
interface Props {
    showSettingsIcon?: boolean;
    title?: string;
}

const NotificationHeader = ({ showSettingsIcon = true, title = 'Notifications' }: Props) => {
    const navigation = useNavigation<any>();
    const insets = useSafeAreaInsets();

    return (
        <View
            className="flex-row items-center justify-between px-4 py-2 bg-[#181A2A]"
            style={{ paddingTop: Math.max(insets.top, 8) }}
        >
            <IconButton onPress={() => navigation.goBack()}>
                <ArrowIcon />
            </IconButton>

            <TextPrimary className="text-xl font-int-semibold text-white">
                {title}
            </TextPrimary>

            {showSettingsIcon ? (
                <IconButton onPress={() => navigation.navigate('MyProfile', { screen: 'NotificationsSettings' })}>
                    <SettingIcon width={24} height={24} />
                </IconButton>
            ) : (
                <View className="w-10" />
            )}
        </View>
    );
};

export default NotificationHeader;
