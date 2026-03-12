import React, { useState, useRef } from 'react';
import { Linking, TouchableOpacity, View, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from 'types/navigation';
import { useQueryClient } from '@tanstack/react-query';
import TextPrimary from 'components/typography/text-primary';
// Manual profile image implementation
import { getEventIcon, NotificationEventType } from '../atoms/eventIcons';
import AcceptDeclineButtons from '../atoms/AcceptDeclineButtons';
import DotsIcon from 'assets/svgs/dots-horizontal.svg';
import { UserCategory } from 'types/common/UserCategorization';
import useUser from 'store/user';
import useReadNotifications from 'services/notification/use-read-notifications';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import NotificationMenu from '../atoms/NotificationMenu';
import { useAppToast } from '@app/wallet/common/components/AppToast/useAppToast';
import { useNotificationSettings } from 'hooks/notifications/useNotificationSettings';
import { updateSubtypePreference } from 'services/user/notification-settings-api';
import useRemoveNotifications from 'services/notification/use-remove-notifications';


interface NotificationItemProps {
    avatar: string;
    category: UserCategory;
    title: string;
    subtitle?: string;
    time: string;
    type: string;
  categoryName?: string | null;
  subtypeName?: string | null;
    hasActions?: boolean;
    onAccept?: () => void;
    onDecline?: () => void;
    url?: string;
    notificationId?: string;
    isRead?: boolean;
    acceptDeclineNotificationId?: string;
    acceptDeclineIsRead?: boolean;
    onLongPress?: () => void;
}

const NotificationItem = ({
    avatar,
    category,
    title,
    subtitle,
    time,
    type,
  categoryName,
  subtypeName,
    hasActions,
    onAccept,
    onDecline,
    url,
    notificationId,
    isRead,
    acceptDeclineNotificationId,
    acceptDeclineIsRead,
    onLongPress
}: NotificationItemProps) => {
    const EventIcon = getEventIcon(type);
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
    const user = useUser(state => state.user);
    const queryClient = useQueryClient();
    const { mutate: markAsRead } = useReadNotifications();
    const { mutate: removeNotification } = useRemoveNotifications();
    const { showSuccess, showError } = useAppToast();

  // Use notification settings to map category/subtype names to IDs
  const { categoriesRef, refreshCategories } = useNotificationSettings();

    const [menuVisible, setMenuVisible] = useState(false);

    // ✅ Mark notification as read
    const handleMarkAsRead = (id: string) => {
        if (!id || isRead) {
            console.log('📌 Notification already read or no ID:', { id, isRead });
            return;
        }

        console.log('📖 Marking notification as read:', {
            notificationId: id,
            timestamp: new Date().toISOString()
        });

        markAsRead([id], {
            onSuccess: (response: any) => {
                console.log('✅ Notification marked as read successfully:', {
                    notificationId: id,
                    response: response,
                    success: response?.success,
                    markedIds: response?.data?.ids || [id],
                    timestamp: new Date().toISOString()
                });

                queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.notifications] });
                console.log('🔄 Notifications query invalidated - list will refresh');
            },
            onError: (error: any) => {
                console.error('❌ Error marking notification as read:', {
                    notificationId: id,
                    error: error,
                    errorMessage: error?.message,
                    errorResponse: error?.response?.data,
                    timestamp: new Date().toISOString()
                });
            }
        });
    };


    const handleNotificationPress = () => {
        // ✅ Mark as read first (if not already read)
        if (notificationId && !isRead) {
            handleMarkAsRead(notificationId);
        }

        if (!url) {
            console.log('⚠️ No URL provided for notification:', notificationId);
            return;
        }

        console.log('🔔 Notification clicked - navigating:', {
            notificationId: notificationId,
            url: url,
            isRead: isRead,
            timestamp: new Date().toISOString()
        });

        // Parse URL
        let urlToParse = url;

        // Handle external URLs (https://, http://)
        if (url.startsWith('http://') || url.startsWith('https://')) {
            // Check if it's an alemx.app.link URL that needs parsing
            if (url.includes('alemx.app.link')) {
                // Extract the path after the domain
                const urlObj = new URL(url);
                urlToParse = `alemx://${urlObj.pathname.replace(/^\//, '')}`;
            } else {
                // External URL - open with Linking
                Linking.openURL(url);
                return;
            }
        }

        // Handle alemx:// URLs
        if (urlToParse.startsWith('alemx://')) {
            const path = urlToParse.replace('alemx://', '');
            const parts = path.split('/').filter(p => p);

            // Determine if we should open comments based on notification type
            const isCommentAction =
                type === NotificationEventType.COMMENT ||
                type === NotificationEventType.LIKE_COMMENT;

            console.log('📍 Parsed URL parts:', parts, { isCommentAction, type });

            // Navigate based on URL pattern
            if ((parts[0] === 'post' || parts[0] === 'posts') && parts[1]) {
                // Update to handle query params: alemx://post/:postId?comment_id=:id
                let postId = parts[1];
                let commentIdFromUrl: string | undefined;

                if (postId.includes('?')) {
                    const [id, query] = postId.split('?');
                    postId = id;
                    const commentParam = query.split('&').find(p => p.startsWith('comment_id='));
                    if (commentParam) commentIdFromUrl = commentParam.split('=')[1];
                }

                const commentId = commentIdFromUrl || (parts[0] === 'posts' && parts[2] === 'comment' && parts[3] ? parts[3] : undefined);
                const openComments = parts[0] === 'posts' || !!commentId || isCommentAction;

                console.log('📝 Navigating to Post:', postId, { openComments, commentId });
                navigation.navigate('Post', {
                    postId,
                    openComments,
                    ...(commentId && { commentId })
                });
            } else if ((parts[0] === 'reel' || parts[0] === 'reels') && parts[1]) {
                // Support both alemx://reel/:id and alemx://reels/:id
                // Handle query params: alemx://reel/:id?comment_id=:id
                let reelId = parts[1];
                let commentIdFromUrl: string | undefined;

                if (reelId.includes('?')) {
                    const [id, query] = reelId.split('?');
                    reelId = id;
                    const commentParam = query.split('&').find(p => p.startsWith('comment_id='));
                    if (commentParam) commentIdFromUrl = commentParam.split('=')[1];
                }

                const commentId = commentIdFromUrl || (parts[2] === 'comment' && parts[3] ? parts[3] : undefined);
                const openComments = isCommentAction || !!commentId;

                console.log('🎬 Navigating to ReelView:', reelId, { openComments, commentId });
                navigation.navigate('BottomTabs', {
                    screen: 'ReelsStack',
                    params: {
                        screen: 'ReelView',
                        params: {
                            reelId,
                            openComments,
                            ...(commentId && { commentId })
                        }
                    }
                });
            } else if (parts[0] === 'user' && parts[1]) {
                // alemx://user/:userId/:username
                const userId = parts[1];
                console.log('👤 Navigating to Profile:', userId);

                if (user?.user_id === userId) {
                    navigation.navigate('MyProfile', {
                        screen: 'Profile',
                        params: { sentContactEmail: false }
                    });
                } else {
                    navigation.navigate('PublicProfile', {
                        screen: 'Profile',
                        params: { id: userId }
                    });
                }
            } else if (parts[0] === 'watchearn' || url.includes('watchearn')) {
                // alemx://watchearn - open external URL
                console.log('💰 Opening Watch & Earn URL');
                Linking.openURL(url);
            } else if (parts[0] === 'wallet') {
                // alemx://wallet
                console.log('💳 Navigating to Wallet');
                navigation.navigate('BottomTabs', {
                    screen: 'WalletStack',
                    params: {
                        screen: 'Wallet'
                    } as any
                });
            } else if (parts[0] === 'messages' && parts[1]) {
                const userId = parts[1];
                console.log('💬 Navigating to Messages:', userId);
                navigation.navigate('BottomTabs', {
                    screen: 'ChatsStack',
                    params: {
                        screen: 'Messages',
                        params: { userId }
                    }
                });
            } else if ((parts[0] === 'story' || parts[0] === 'stories') && parts[1]) {
                let storyId = parts[1];
                let commentId: string | undefined;

                if (storyId.includes('?')) {
                    const [id, query] = storyId.split('?');
                    storyId = id;
                    const commentParam = query.split('&').find(p => p.startsWith('comment_id='));
                    if (commentParam) commentId = commentParam.split('=')[1];
                }

                console.log('📖 Navigating to Story:', storyId, { commentId });
                navigation.navigate('PreviewStory', {
                    storyId,
                    ...(commentId && { commentId })
                });
            } else {
                // Unknown URL pattern - try to open as external URL
                console.warn('⚠️ Unknown URL pattern, opening externally:', url);
                Linking.openURL(url);
            }
        } else {
            // Not an alemx:// URL - open externally
            console.log('🌐 Opening external URL:', url);
            Linking.openURL(url);
        }
    };

    const handleDotsPress = () => {
        setMenuVisible(true);
    };

    const handleTurnOffSimilar = async () => {
        setMenuVisible(false);

        if (!categoryName || !subtypeName) {
            console.warn('⚠️ TurnOffSimilar: missing category or subtype on notification', {
                categoryName,
                subtypeName,
                notificationId,
            });
            showError('Cannot turn off similar notifications for this item.');
            return;
        }

        try {
            // Ensure we have the latest categories from API
            let categoriesData = categoriesRef.current;
            if (!categoriesData || categoriesData.length === 0) {
                const result = await refreshCategories();
                categoriesData = result.data?.data?.categories || [];
            }

            const categoryData = categoriesData.find(
                (cat) => cat.category.name === categoryName
            );

            if (!categoryData) {
                console.warn('⚠️ TurnOffSimilar: category not found', {
                    categoryName,
                    available: categoriesData.map((c) => c.category.name),
                });
                showError('Unable to find matching notification category.');
                return;
            }

            const subtype = categoryData.subtypes.find(
                (sub) => sub.name === subtypeName
            );

            if (!subtype) {
                console.warn('⚠️ TurnOffSimilar: subtype not found', {
                    categoryName,
                    subtypeName,
                    available: categoryData.subtypes.map((s) => s.name),
                });
                showError('Unable to find matching notification type.');
                return;
            }

            const payload = {
                category_id: categoryData.category.id,
                subtype_id: subtype.id,
                enabled: false,
            };

            console.log('📡 TurnOffSimilar: updating subtype preference', {
                payload,
                notificationId,
            });

            const response = await updateSubtypePreference(payload);

            // Refresh cached notification settings so UI stays in sync
            queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.notificationCategories] });

            const message =
                response?.data?.message ||
                'Turned off similar notifications';
            showSuccess(message);
        } catch (error: any) {
            console.error('❌ TurnOffSimilar: API error', {
                message: error?.message,
                status: error?.response?.status,
                data: error?.response?.data,
            });

            showError(
                error?.response?.data?.message ||
                'Failed to turn off similar notifications.'
            );
        }
    };

    const handleDelete = () => {
        if (!notificationId) {
            showError('Unable to delete notification: ID missing');
            return;
        }

        setMenuVisible(false);

        removeNotification([notificationId], {
            onSuccess: () => {
                showSuccess('Notification deleted');
                queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.notifications] });
            },
            onError: (error: any) => {
                showError(error?.response?.data?.message || 'Failed to delete notification');
            }
        });
    };

    return (
        <>
            <TouchableOpacity
                onPress={handleNotificationPress}
                onLongPress={onLongPress}
                activeOpacity={0.7}
            >
                <View className="bg-[#181A2A] p-4 mb-3 rounded-xl mx-4">
                    <View className="flex-row">

                        <View className="relative">
                            <Image
                                source={avatar ? { uri: avatar } : require('assets/images/avatard.webp')}
                                className="w-12 h-12 rounded-full"
                                style={{ width: 48, height: 48, borderRadius: 24 }}
                            />
                            {EventIcon && (
                                <View
                                    className="absolute -right-2 -bottom-1 rounded-full p-[3px] border-2 border-[#181A2A] z-10"
                    
                                >
                                    <EventIcon width={14} height={14} color="white" />
                                </View>
                            )}
                        </View>

                        <View className="flex-1 ml-3">
                            <View className="flex-row justify-between items-start">
                                <View className="flex-1">
                                    <TextPrimary className="text-white font-int-semibold text-[15px]">
                                        {title}
                                    </TextPrimary>
                                    {subtitle && (
                                        <TextPrimary className="text-[#8E8E93] text-sm mt-1">
                                            {subtitle}
                                        </TextPrimary>
                                    )}
                                </View>
                                <View className="items-end">
                                    <TextPrimary className="text-[#8E8E93] text-xs">
                                        {time}
                                    </TextPrimary>
                                    <TouchableOpacity
                                        onPress={handleDotsPress}
                                        className="mt-2"
                                    >
                                        <DotsIcon width={20} height={20} color="#8E8E93" />
                                    </TouchableOpacity>
                                </View>
                            </View>

                            {hasActions && (
                                <AcceptDeclineButtons
                                    onAccept={onAccept}
                                    onDecline={onDecline}
                                    notificationId={acceptDeclineNotificationId}
                                    isRead={acceptDeclineIsRead}
                                />
                            )}
                        </View>
                    </View>
                </View>
            </TouchableOpacity>

            <NotificationMenu
                visible={menuVisible}
                onClose={() => setMenuVisible(false)}
                onTurnOffSimilar={handleTurnOffSimilar}
                onDelete={handleDelete}
            />
        </>
    );
};

export default NotificationItem;
