import React, { useState, useEffect, useRef } from 'react';
import { ScrollView, View } from 'react-native';
import NotificationHeader from '../molecules/NotificationHeader';
import SubSettingToggle from '../molecules/SubSettingToggle';
import TextPrimary from 'components/typography/text-primary';
import { CATEGORY_ICONS, ITEM_ICONS, BellIcon } from '../iconsMap';
import { useNotificationSettings } from 'hooks/notifications/useNotificationSettings';
import { useSubtypeToggle } from 'hooks/notifications/useNotificationToggle';
import { updateCategoryPreference } from 'services/user/notification-settings-api';
import { useAppToast } from '@app/wallet/common/components/AppToast/useAppToast';
import type { CategoryData } from 'services/user/notification-settings-api';

interface Props {
    categoryData: CategoryData;
}

const NotificationSubSettings = ({ categoryData }: Props) => {
    const { refreshCategories } = useNotificationSettings();
    const [categoryState, setCategoryState] = useState<CategoryData>(categoryData);
    const categoryStateRef = useRef<CategoryData>(categoryData);
    // Store previous subtype states before master toggle is turned OFF
    const previousSubtypeStatesRef = useRef<Map<number, boolean>>(new Map());
    
    const { showSuccess, showError } = useAppToast();

    // Update ref when state changes
    useEffect(() => {
        categoryStateRef.current = categoryState;
    }, [categoryState]);

    // Update state when categoryData prop changes
    useEffect(() => {
        setCategoryState(categoryData);
        categoryStateRef.current = categoryData;
        
        // Initialize previous subtype states with current states
        // This ensures we have a baseline to restore from
        categoryData.subtypes.forEach((subtype) => {
            if (!previousSubtypeStatesRef.current.has(subtype.id)) {
                previousSubtypeStatesRef.current.set(subtype.id, subtype.enabled);
            }
        });
    }, [categoryData]);

    const { toggleSubtype } = useSubtypeToggle(setCategoryState, categoryStateRef);

    const handleMainToggle = async (value: boolean) => {
        const previousValue = categoryState.category_enabled;
        
        console.log('🔄 Master toggle clicked:', {
            categoryId: categoryData.category.id,
            categoryName: categoryData.category.display_name,
            previousValue,
            newValue: value
        });

        // If turning OFF: Save current subtype states
        if (!value && previousValue) {
            console.log('💾 Saving subtype states before turning OFF');
            categoryState.subtypes.forEach((subtype) => {
                previousSubtypeStatesRef.current.set(subtype.id, subtype.enabled);
                console.log(`  - Subtype ${subtype.id} (${subtype.display_name}): ${subtype.enabled}`);
            });
        }

        // Optimistic update
        if (value) {
            // Turning ON: Restore previous states or keep current if no previous state
            setCategoryState((prev) => ({
                ...prev,
                category_enabled: value,
                subtypes: prev.subtypes.map((sub) => {
                    const previousState = previousSubtypeStatesRef.current.get(sub.id);
                    const restoredState = previousState !== undefined ? previousState : sub.enabled;
                    console.log(`  - Restoring subtype ${sub.id} (${sub.display_name}): ${restoredState}`);
                    return { ...sub, enabled: restoredState };
                })
            }));
        } else {
            // Turning OFF: Set all subtypes to false
            setCategoryState((prev) => ({
                ...prev,
                category_enabled: value,
                subtypes: prev.subtypes.map((sub) => ({ ...sub, enabled: false }))
            }));
        }

        try {
            console.log('📡 Calling API: updateCategoryPreference', {
                category_id: categoryData.category.id,
                enabled: value
            });

            const response = await updateCategoryPreference({
                category_id: categoryData.category.id,
                enabled: value
            });

            console.log('✅ API Response:', response);

            // Use API response message for toast
            if (response.success && response.data.message) {
                showSuccess(response.data.message);
            } else {
                showSuccess(`${categoryData.category.display_name} notifications ${value ? 'enabled' : 'disabled'}`);
            }
            
            // Refresh categories to get latest state from server
            await refreshCategories();
        } catch (error: any) {
            console.error('❌ Error updating category preference:', {
                error,
                message: error?.message,
                response: error?.response?.data,
                status: error?.response?.status
            });
            
            // Revert on error
            setCategoryState((prev) => ({
                ...prev,
                category_enabled: previousValue
            }));
            showError('Unable to update setting. Please try again.');
        }
    };

    const handleSubtypeToggle = (subtypeId: number) => {
        if (!categoryState.category_enabled) return;
        toggleSubtype(categoryData.category.id, subtypeId);
    };

    // Map subtype name to icon key
    const getSubtypeIconKey = (subtypeName: string): string => {
        const nameMap: Record<string, string> = {
            follow_requests: 'follow_requests',
            new_followers: 'new_followers',
            follow_suggestions: 'follow_suggestions',
            accepted_requests: 'accepted_requests',
            milestones: 'milestones',
            new_messages: 'direct_messages',
            unread_messages: 'message_requests', // Maps to UnreadMessageIcon
            reactions: 'story_reactions', // Maps to ReactionsIcon
            new_comments: 'comments',
            mentions: 'mentions',
            likes: 'likes',
            shares: 'shares', // Maps to ShareReelIcon
            reposts: 'reposts', // Maps to RepostIcon
            replies: 'story_replies',
            story_likes: 'story_reactions',
            stars_received: 'stars_received',
            revenue_stats: 'stars_milestones', // Maps to RevenueStatsIcon
            paid_messages: 'paid_messages',
            paid_replies: 'paid_messages',
            paid_audio_calls: 'purchased_content',
            paid_video_calls: 'purchased_content',
            watch_earn: 'purchased_content'
        };
        return nameMap[subtypeName] || 'likes';
    };

    // Use BellIcon for the main category toggle as requested
    const categoryIcon = BellIcon;

    return (
        <View className="flex-1 bg-[#181A2A]">
            <NotificationHeader title={categoryData.category.display_name} showSettingsIcon={false} />

            <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
                <View className="mx-4 bg-[#1f2226] rounded-2xl overflow-hidden mt-6">
                    <SubSettingToggle
                        Icon={categoryIcon}
                        title={`${categoryData.category.display_name} notifications`}
                        isEnabled={categoryState.category_enabled}
                        onToggle={handleMainToggle}
                    />
                </View>

                <View className="px-4 pt-8 pb-2">
                    <TextPrimary className={`text-[#8E8E93] text-xs font-int-bold uppercase tracking-wider ${!categoryState.category_enabled ? 'opacity-50' : ''}`}>
                        Manage
                    </TextPrimary>
                </View>

                <View className="mx-4 bg-[#1f2226] rounded-2xl overflow-hidden mt-2 mb-10">
                    {categoryState.subtypes.map((subtype) => {
                        const iconKey = getSubtypeIconKey(subtype.name);
                        const SubtypeIcon = ITEM_ICONS[iconKey] || BellIcon;

                        return (
                            <SubSettingToggle
                                key={subtype.id}
                                Icon={SubtypeIcon}
                                title={subtype.display_name}
                                isEnabled={categoryState.category_enabled ? subtype.enabled : false}
                                onToggle={() => handleSubtypeToggle(subtype.id)}
                                disabled={!categoryState.category_enabled}
                            />
                        );
                    })}
                </View>
            </ScrollView>
        </View>
    );
};

export default NotificationSubSettings;
