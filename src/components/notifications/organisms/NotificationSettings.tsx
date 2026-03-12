import React, { useState, useEffect, useRef } from 'react';
import { ScrollView, View } from 'react-native';
import ManageItem from '../molecules/ManageItem';
import SettingToggle from '../molecules/SettingToggle';
import TextPrimary from 'components/typography/text-primary';
import { useNavigation } from '@react-navigation/native';
import { useNotificationSettings } from 'hooks/notifications/useNotificationSettings';
import { CATEGORY_ICONS } from '../iconsMap';
import { updateGlobalSettings, getNotificationCategories } from 'services/user/notification-settings-api';
import { useAppToast } from '@app/wallet/common/components/AppToast/useAppToast';
import LoadingIndicator from 'components/loading-indicator';

import InAppIcon from 'assets/svgs/notificationIcon.svg';
import SoundIcon from 'assets/svgs/sound-icon.svg';

const NotificationSettings = () => {
    const navigation = useNavigation<any>();
    const { categories, isLoading, globalSettings } = useNotificationSettings();
    const [inAppEnabled, setInAppEnabled] = useState(true);
    const [soundEnabled, setSoundEnabled] = useState(true);
    const { showSuccess, showError } = useAppToast();

    useEffect(() => {
        if (globalSettings) {
            setInAppEnabled(globalSettings.in_app_notifications);
            setSoundEnabled(globalSettings.sound_enabled);
        }
    }, [globalSettings]);

    const navigateToSubSettings = (categoryId: string | number) => {
        // Convert to string for navigation (navigation expects string)
        const navCategoryId = typeof categoryId === 'number' 
            ? categoryId.toString() 
            : categoryId;
        
        navigation.navigate('NotificationSubSettings', { categoryId: navCategoryId });
    };

    const handleInAppToggle = async (value: boolean) => {
        const previousValue = inAppEnabled;
        setInAppEnabled(value);

        try {
            await updateGlobalSettings({ in_app_notifications: value });
            showSuccess(`In-app notifications ${value ? 'enabled' : 'disabled'}`);
        } catch (error: any) {
            console.error('Error updating in-app notifications:', error);
            setInAppEnabled(previousValue);
            showError('Unable to update setting. Please try again.');
        }
    };

    const handleSoundToggle = async (value: boolean) => {
        const previousValue = soundEnabled;
        setSoundEnabled(value);

        try {
            await updateGlobalSettings({ sound_enabled: value });
            showSuccess(`Sound ${value ? 'enabled' : 'disabled'}`);
        } catch (error: any) {
            console.error('Error updating sound settings:', error);
            setSoundEnabled(previousValue);
            showError('Unable to update setting. Please try again.');
        }
    };

    if (isLoading) {
        return (
            <View className="flex-1 bg-[#181A2A] justify-center items-center">
                <LoadingIndicator />
            </View>
        );
    }

    return (
        <ScrollView className="flex-1 bg-[#181A2A]" showsVerticalScrollIndicator={false}>
            <View className="px-4 pt-6 pb-2">
                <TextPrimary className="text-[#8E8E93] text-xs font-int-bold uppercase tracking-wider">
                    Manage
                </TextPrimary>
            </View>

            <View className="mx-4 bg-[#1f2226] rounded-2xl overflow-hidden mt-2">
                {categories.map((cat) => (
                    <ManageItem
                        key={cat.id}
                        Icon={CATEGORY_ICONS[cat.id] || InAppIcon}
                        label={cat.title}
                        onPress={() => navigateToSubSettings(cat.categoryId.toString())}
                    />
                ))}
            </View>

            <View className="px-4 pt-8 pb-2">
                <TextPrimary className="text-[#8E8E93] text-xs font-int-bold uppercase tracking-wider">
                    Settings
                </TextPrimary>
            </View>

            <View className="mx-4 bg-[#1f2226] rounded-2xl overflow-hidden mt-2 mb-10">
                <SettingToggle
                    Icon={InAppIcon}
                    title="In-app notifications"
                    description="Push notifications don't appear while the app is open. In-app banners can be shown instead."
                    isEnabled={inAppEnabled}
                    onToggle={handleInAppToggle}
                />
                <SettingToggle
                    Icon={SoundIcon}
                    title="Sound and vibration"
                    description="Applies to both in-app and push notifications."
                    isEnabled={soundEnabled}
                    onToggle={handleSoundToggle}
                />
            </View>
        </ScrollView>
    );
};

export default NotificationSettings;
