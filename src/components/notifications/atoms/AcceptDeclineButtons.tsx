import React from 'react';
import { TouchableOpacity, View } from 'react-native';
import TextPrimary from 'components/typography/text-primary';
import useReadNotifications from 'services/notification/use-read-notifications';
import { useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from 'lib/constants/query-keys';

interface Props {
    onAccept?: () => void;
    onDecline?: () => void;
    notificationId?: string; 
    isRead?: boolean; 
}

const AcceptDeclineButtons = ({ onAccept, onDecline, notificationId, isRead }: Props) => {
    const queryClient = useQueryClient();
    const { mutate: markAsRead } = useReadNotifications();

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

                // ✅ Invalidate notifications query to refresh the list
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

    // ✅ Handle accept with read API call
    const handleAccept = () => {
        // Mark as read first
        if (notificationId && !isRead) {
            handleMarkAsRead(notificationId);
        }
        // Then call the accept callback
        onAccept?.();
    };

    // ✅ Handle decline with read API call
    const handleDecline = () => {
        // Mark as read first
        if (notificationId && !isRead) {
            handleMarkAsRead(notificationId);
        }
        // Then call the decline callback
        onDecline?.();
    };

    if (isRead) {
        return null;
    }

    return (
        <View className="flex-row mt-3">
            <TouchableOpacity
                onPress={handleAccept}
                className="flex-1 bg-gray-600 py-2.5 rounded-xl mr-2"
            >
                <TextPrimary className="text-[#0D0D12] text-center font-int-semibold text-sm">
                    Accept
                </TextPrimary>
            </TouchableOpacity>

            <TouchableOpacity
                onPress={handleDecline}
                className="flex-1 bg-[#2D2D3A] py-2.5 rounded-xl"
            >
                <TextPrimary className="text-white text-center font-int-semibold text-sm">
                    Decline
                </TextPrimary>
            </TouchableOpacity>
        </View>
    );
};

export default AcceptDeclineButtons;
