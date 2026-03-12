import React from 'react';
import { View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import NotificationSubSettings from 'components/notifications/organisms/NotificationSubSettings';
import { useNotificationSettings } from 'hooks/notifications/useNotificationSettings';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MyProfileStackParamList } from 'types/navigation';
import LoadingIndicator from 'components/loading-indicator';

type Props = NativeStackScreenProps<MyProfileStackParamList, 'NotificationSubSettings'>;

const NotificationSubSettingsScreen = ({ route }: Props) => {
    const { categoryId } = route.params;
    const queryClient = useQueryClient();
    const { getCategoryDataById, isLoading, refreshCategories } = useNotificationSettings();

    // Invalidate cache + refetch when screen is focused so toggles always show server state
    useFocusEffect(
        React.useCallback(() => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.notificationCategories] });
            refreshCategories();
        }, [queryClient, refreshCategories])
    );
    // Convert string categoryId to number for API lookup
    const apiCategoryId = typeof categoryId === 'string' ? parseInt(categoryId, 10) : categoryId;
    const categoryData = getCategoryDataById(apiCategoryId);

    if (isLoading) {
        return (
            <View className="flex-1 bg-[#181A2A] justify-center items-center">
                <LoadingIndicator />
            </View>
        );
    }

    if (!categoryData) {
        return <View className="flex-1 bg-[#181A2A]" />;
    }

    return (
        <NotificationSubSettings categoryData={categoryData} />
    );
};

export default NotificationSubSettingsScreen;
