import React, { useMemo } from 'react';
import { ScrollView, View, ActivityIndicator } from 'react-native';
import NotificationHeader from '../molecules/NotificationHeader';
import NotificationTabs from '../molecules/NotificationTabs';
import NotificationItem from '../molecules/NotificationItem';
import TextPrimary from 'components/typography/text-primary';
import { UserCategory } from 'types/common/UserCategorization';
import { NotificationEventType } from '../atoms/eventIcons';
import { getNofificationCreatedDate } from 'lib/utils/date';
import useNotifications from 'services/notification/use-notifications';
import useAcceptFollowRequest from 'services/user/accept-follow-request';
import useRejectFollowRequest from 'services/user/reject-follow-request';
import { useAppToast } from '@app/wallet/common/components/AppToast/useAppToast';
import { useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import FollowersIcon from 'assets/svgs/group-people.svg';
import PostsIcon from 'assets/svgs/file.svg';
import StoriesIcon from 'assets/svgs/stories-btn.svg';
import ReelsIcon from 'assets/svgs/reels.svg';
import type { NotificationType } from 'types/base/Notification';
import TrashIcon from 'assets/svgs/delete-chat.svg';
import ReadIcon from 'assets/svgs/mark-as-read.svg';
import CancelIcon from 'assets/svgs/cancel.svg';
import useReadAllNotifications from 'services/notification/use-read-all-notifications';
import useRemoveAllNotifications from 'services/notification/use-remove-all-notifications';
import PopoverMenuModal, { PopoverMenuItem } from 'components/popover-menu-modal';

// Fixed tabs by category_name – always show all; empty tabs show "No notifications yet"
const TABS = [
    { id: 'all', label: 'All' },
    { id: 'followers', label: 'Followers', Icon: FollowersIcon },
    { id: 'posts', label: 'Posts', Icon: PostsIcon },
    { id: 'reels', label: 'Reels', Icon: ReelsIcon },
    { id: 'stories', label: 'Stories', Icon: StoriesIcon },
];

// Map API notification titles to event types
const mapTitleToEventType = (title: string): string => {
    const titleLower = title.toLowerCase();
    
    if (titleLower.includes('follow request')) {
        return NotificationEventType.FOLLOW_REQUEST;
    }
    if (titleLower.includes('liked your post') || titleLower === 'post liked' || titleLower.includes('liked your reel') || titleLower === 'reel liked') {
        return NotificationEventType.LIKE_POST;
    }
    if (titleLower.includes('commented') || titleLower === 'post commented' || titleLower === 'reel commented') {
        return NotificationEventType.COMMENT;
    }
    if (titleLower.includes('reacted') || titleLower === 'post reaction') {
        return NotificationEventType.REACTION;
    }
    if (titleLower.includes('liked your comment') || titleLower === 'comment liked' || titleLower.includes('liked your reel comment')) {
        return NotificationEventType.LIKE_COMMENT;
    }
    if (titleLower.includes('mention')) {
        return NotificationEventType.MENTION;
    }
    
    return NotificationEventType.LIKE_POST; // Default
};

// Map notification to UI format
interface MappedNotification {
    id: string;
    avatar: string;
    category: UserCategory;
    title: string;
    subtitle?: string;
    time: string;
    type: string;
    hasActions: boolean;
    originalNotification: NotificationType; // Keep original for actions
}

const mapNotificationToUI = (notification: NotificationType): MappedNotification => {
    const eventType = mapTitleToEventType(notification.title);
    const isFollowRequest = notification.title === 'Follow Request';
    
    return {
        id: notification.id,
        avatar: notification.profile_photo || notification.logo || '',
        category: 'GRAY' as UserCategory, // Default category, can be enhanced
        title: notification.nickname || notification.title,
        subtitle: notification.raw_body || notification.body,
        time: getNofificationCreatedDate(notification.created),
        type: eventType,
        hasActions: isFollowRequest,
        originalNotification: notification // Keep original for actions
    };
};

const StaticNotifications = () => {
    const [activeTab, setActiveTab] = React.useState('all');
    const { data, isLoading, error } = useNotifications();
    const queryClient = useQueryClient();
    const { mutate: acceptFollowRequest } = useAcceptFollowRequest();
    const { mutate: rejectFollowRequest } = useRejectFollowRequest();
    const { mutate: readAllNotifications } = useReadAllNotifications();
    const { mutate: removeAllNotifications } = useRemoveAllNotifications();
    const { showSuccess, showError } = useAppToast();

    const [batchMenuVisible, setBatchMenuVisible] = React.useState(false);
    const [batchMenuAnchor, setBatchMenuAnchor] = React.useState<{ top?: number; right?: number; bottom?: number; left?: number } | undefined>();
    const [longPressedUnread, setLongPressedUnread] = React.useState(false);

    // Flatten all notifications from pages
    const allNotifications = useMemo(() => {
        if (!data?.pages) return [];
        return data.pages.flatMap(page => page?.data?.notifications || []);
    }, [data]);

    // Filter notifications by active tab (category_name) and read status
    const { newNotifications, readNotifications } = useMemo(() => {
        let filtered = allNotifications;
        if (activeTab !== 'all') {
            filtered = allNotifications.filter(notif => notif.category_name === activeTab);
        }

        const newNotifs: NotificationType[] = [];
        const readNotifs: NotificationType[] = [];

        filtered.forEach(notif => {
            if (!notif.read) {
                newNotifs.push(notif);
            } else {
                readNotifs.push(notif);
            }
        });

        return {
            newNotifications: newNotifs.map(mapNotificationToUI),
            readNotifications: readNotifs.map(mapNotificationToUI)
        };
    }, [allNotifications, activeTab]);

    const handleBatchMarkAsRead = () => {
        readAllNotifications(undefined, {
            onSuccess: () => {
                showSuccess('All notifications marked as read');
                setBatchMenuVisible(false);
                queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.notifications] });
            },
            onError: (error: any) => {
                showError(error?.response?.data?.message || 'Failed to mark notifications as read');
            }
        });
    };

    const handleBatchDelete = () => {
        removeAllNotifications(undefined, {
            onSuccess: () => {
                showSuccess('All notifications deleted');
                setBatchMenuVisible(false);
                queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.notifications] });
            },
            onError: (error: any) => {
                showError(error?.response?.data?.message || 'Failed to delete notifications');
            }
        });
    };

    const handleLongPress = (isUnread: boolean) => {
        setLongPressedUnread(isUnread);
        // Position menu in the middle-right of the screen
        setBatchMenuAnchor({
            top: 300, // Roughly middle for a common screen height, PopoverMenuModal will handle the rest
            right: 16,
        });
        setBatchMenuVisible(true);
    };

    const batchMenuItems: PopoverMenuItem[] = useMemo(() => {
        const items: PopoverMenuItem[] = [];
        
        // Only show "Read All" if an unread notification was long-pressed
        if (longPressedUnread) {
            items.push({
                icon: <ReadIcon width={18} height={18} color="white" />,
                text: 'Read All',
                textColor: '#FFFFFF',
                onPress: handleBatchMarkAsRead,
            });
        }
        
        items.push({
            icon: <TrashIcon width={18} height={18} color="#FF8000" />,
            text: 'Remove All',
            textColor: '#FF8000',
            onPress: handleBatchDelete,
        });
        
        items.push({
            icon: <CancelIcon width={18} height={18} color="#8E8E93" />,
            text: 'Cancel',
            textColor: '#8E8E93',
            onPress: () => setBatchMenuVisible(false),
        });
        
        return items;
    }, [longPressedUnread, handleBatchMarkAsRead, handleBatchDelete]);

    // Handle Accept Follow Request
    const handleAcceptFollowRequest = (notification: NotificationType) => {
        // Extract user ID from URL: alemx://user/{userId}/{username}
        let userId: string | null = null;
        
        try {
            if (notification.url.startsWith('alemx://')) {
                const path = notification.url.replace('alemx://', '');
                const parts = path.split('/').filter(p => p);
                
                if (parts[0] === 'user' && parts[1]) {
                    userId = parts[1];
                }
            } else if (notification.url.includes('/user/')) {
                const urlParts = notification.url.split('/');
                const userIdIndex = urlParts.findIndex(part => part === 'user');
                userId = userIdIndex !== -1 && urlParts[userIdIndex + 1] 
                    ? urlParts[userIdIndex + 1] 
                    : null;
            }

            if (!userId) {
                console.error('❌ Unable to extract user ID from URL:', notification.url);
                showError('Unable to find user ID');
                return;
            }

            console.log('✅ Accepting follow request:', { 
                userId, 
                notificationId: notification.id,
                url: notification.url,
                timestamp: new Date().toISOString()
            });

            acceptFollowRequest(userId, {
                onSuccess: (response: any) => {
                    console.log('✅ Follow request accepted successfully:', {
                        userId: response?.user_id || userId,
                        notificationId: notification.id,
                        response: response,
                        timestamp: new Date().toISOString()
                    });
                    showSuccess('Follow request accepted');
                    queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.notifications] });
                },
                onError: (error: any) => {
                    console.error('❌ Error accepting follow request:', {
                        userId,
                        notificationId: notification.id,
                        error: error,
                        errorMessage: error?.message,
                        errorResponse: error?.response?.data,
                        timestamp: new Date().toISOString()
                    });
                    showError(error?.response?.data?.error || 'Failed to accept follow request');
                }
            });
        } catch (error: any) {
            console.error('❌ Error parsing URL for accept follow request:', {
                url: notification.url,
                error: error,
                timestamp: new Date().toISOString()
            });
            showError('Unable to process follow request');
        }
    };

    // Handle Decline Follow Request
    const handleDeclineFollowRequest = (notification: NotificationType) => {
        let userId: string | null = null;
        
        try {
            if (notification.url.startsWith('alemx://')) {
                const path = notification.url.replace('alemx://', '');
                const parts = path.split('/').filter(p => p);
                
                if (parts[0] === 'user' && parts[1]) {
                    userId = parts[1];
                }
            } else if (notification.url.includes('/user/')) {
                const urlParts = notification.url.split('/');
                const userIdIndex = urlParts.findIndex(part => part === 'user');
                userId = userIdIndex !== -1 && urlParts[userIdIndex + 1] 
                    ? urlParts[userIdIndex + 1] 
                    : null;
            }

            if (!userId) {
                console.error('❌ Unable to extract user ID from URL:', notification.url);
                showError('Unable to find user ID');
                return;
            }

            console.log('❌ Declining follow request:', { 
                userId, 
                notificationId: notification.id,
                url: notification.url,
                timestamp: new Date().toISOString()
            });

            rejectFollowRequest(userId, {
                onSuccess: (response: any) => {
                    console.log('✅ Follow request rejected successfully:', {
                        userId: response?.user_id || userId,
                        notificationId: notification.id,
                        response: response,
                        timestamp: new Date().toISOString()
                    });
                    showSuccess('Follow request declined');
                    queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.notifications] });
                },
                onError: (error: any) => {
                    console.error('❌ Error rejecting follow request:', {
                        userId,
                        notificationId: notification.id,
                        error: error,
                        errorMessage: error?.message,
                        errorResponse: error?.response?.data,
                        timestamp: new Date().toISOString()
                    });
                    showError(error?.response?.data?.error || 'Failed to decline follow request');
                }
            });
        } catch (error: any) {
            console.error('❌ Error parsing URL for reject follow request:', {
                url: notification.url,
                error: error,
                timestamp: new Date().toISOString()
            });
            showError('Unable to process follow request');
        }
    };

    if (isLoading) {
        return (
            <View className="flex-1 bg-[#1f2226]">
                <NotificationHeader />
                <View className="flex-1 justify-center items-center">
                    <ActivityIndicator size="large" color="#FFFFFF" />
                </View>
            </View>
        );
    }

    if (error) {
        return (
            <View className="flex-1 bg-[#1f2226]">
                <NotificationHeader />
                <View className="flex-1 justify-center items-center">
                    <TextPrimary className="text-white">Error loading notifications</TextPrimary>
                </View>
            </View>
        );
    }

    return (
        <View className="flex-1 bg-[#1f2226]">
            <NotificationHeader />
            <ScrollView showsVerticalScrollIndicator={false}>
                <NotificationTabs
                    tabs={TABS}
                    activeTab={activeTab}
                    onTabPress={setActiveTab}
                />

                {/* New Notifications Section */}
                {newNotifications.length > 0 && (
                    <>
                        <View className="px-4 mb-4 mt-4 flex-row justify-between items-center">
                            <TextPrimary className="text-white text-xl font-int-semibold">
                                New
                            </TextPrimary>
                        </View>

                        {newNotifications.map(item => (
                            <NotificationItem
                                key={item.id}
                                avatar={item.avatar}
                                category={item.category}
                                title={item.title}
                                subtitle={item.subtitle}
                                time={item.time}
                                type={item.type}
                                categoryName={item.originalNotification.category_name}
                                subtypeName={item.originalNotification.subtype_name}
                                hasActions={item.hasActions}
                                url={item.originalNotification.url}
                                notificationId={item.originalNotification.id}
                                isRead={item.originalNotification.read}
                                onAccept={item.hasActions ? () => handleAcceptFollowRequest(item.originalNotification) : undefined}
                                onDecline={item.hasActions ? () => handleDeclineFollowRequest(item.originalNotification) : undefined}
                                acceptDeclineNotificationId={item.hasActions ? item.originalNotification.id : undefined}
                                acceptDeclineIsRead={item.hasActions ? item.originalNotification.read : undefined}
                                onLongPress={() => handleLongPress(true)}
                            />
                        ))}
                    </>
                )}

                {/* Read Notifications Section */}
                {readNotifications.length > 0 && (
                    <>
                        <View className="px-4 mb-4 mt-4 flex-row justify-between items-center">
                            <TextPrimary className="text-white text-xl font-int-semibold">
                                Read
                            </TextPrimary>
                        </View>

                        {readNotifications.map(item => (
                            <NotificationItem
                                key={item.id}
                                avatar={item.avatar}
                                category={item.category}
                                title={item.title}
                                subtitle={item.subtitle}
                                time={item.time}
                                type={item.type}
                                categoryName={item.originalNotification.category_name}
                                subtypeName={item.originalNotification.subtype_name}
                                hasActions={item.hasActions}
                                url={item.originalNotification.url}
                                notificationId={item.originalNotification.id}
                                isRead={item.originalNotification.read}
                                onAccept={item.hasActions ? () => handleAcceptFollowRequest(item.originalNotification) : undefined}
                                onDecline={item.hasActions ? () => handleDeclineFollowRequest(item.originalNotification) : undefined}
                                acceptDeclineNotificationId={item.hasActions ? item.originalNotification.id : undefined}
                                acceptDeclineIsRead={item.hasActions ? item.originalNotification.read : undefined}
                                onLongPress={() => handleLongPress(false)}
                            />
                        ))}
                    </>
                )}

                {/* Empty State */}
                {newNotifications.length === 0 && readNotifications.length === 0 && (
                    <View className="flex-1 justify-center items-center py-20">
                        <TextPrimary className="text-[#8E8E93] text-base">
                            No notifications yet
                        </TextPrimary>
                    </View>
                )}
            </ScrollView>

            <PopoverMenuModal
                visible={batchMenuVisible}
                onClose={() => setBatchMenuVisible(false)}
                items={batchMenuItems}
                anchor={batchMenuAnchor}
                minWidth={180}
                backgroundColor="rgba(31, 34, 38, 0.98)"
            />
        </View>
    );
};

export default StaticNotifications;
