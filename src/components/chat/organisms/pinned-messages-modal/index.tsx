import React, { useMemo, useState } from 'react';
import { View, TouchableOpacity, Modal, StyleSheet, Pressable, ScrollView, Dimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import TextPrimary from 'components/typography/text-primary';
import { MessageBubble } from 'components/chat/molecules/message-bubble';
import { DateSeparator } from 'components/chat/molecules/date-separator';
import { ForwardedMessage } from 'components/chat/molecules/forwarded-message';
import { PinnedMessageContextMenu } from 'components/chat/molecules/pinned-message-context-menu';
import type { Message as ReduxMessage } from 'store/redux/chatSlice';
import { COLORS } from 'lib/colors';
import CloseIcon from 'assets/svgs/close.svg';

interface PinnedMessagesModalProps {
    visible: boolean;
    onClose: () => void;
    pinnedMessages: ReduxMessage[];
    onMessagePress: (message: ReduxMessage) => void;
    onUnpinAll: () => void;
    onUnpinMessage: (messageId: string) => void;
    currentUserId: string | null;
}

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export function PinnedMessagesModal({
    visible,
    onClose,
    pinnedMessages,
    onMessagePress,
    onUnpinAll,
    onUnpinMessage,
    currentUserId
}: PinnedMessagesModalProps) {
    const insets = useSafeAreaInsets();
    const [contextMenuVisible, setContextMenuVisible] = useState(false);
    const [selectedMessage, setSelectedMessage] = useState<ReduxMessage | null>(null);
    const [contextMenuPosition, setContextMenuPosition] = useState<{ x: number; y: number; width: number } | undefined>(undefined);

    const handleMessageLongPress = (message: ReduxMessage, event: any) => {
        const { pageX, pageY } = event.nativeEvent;
        const { width } = Dimensions.get('window');
        
        const messageWidth = width - 32; 
        
        setSelectedMessage(message);
        setContextMenuPosition({
            x: pageX,
            y: pageY,
            width: messageWidth
        });
        setContextMenuVisible(true);
    };

    const handleShowMessage = () => {
        if (selectedMessage) {
            onMessagePress(selectedMessage);
            onClose();
        }
    };

    const handleUnpin = () => {
        if (selectedMessage) {
            onUnpinMessage(selectedMessage.id);
            setSelectedMessage(null);
        }
    };

    const formattedMessages = useMemo(() => {
        if (pinnedMessages.length === 0) return [];

        const sortedMessages = [...pinnedMessages].sort((a, b) => a.timestamp - b.timestamp);

        const formatted: Array<ReduxMessage | { type: 'date'; dateSeparator: string; id: string }> = [];
        let lastDate: string | null = null;

        sortedMessages.forEach((msg) => {
            const messageDate = new Date(msg.timestamp);
            const dateStr = messageDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

            if (dateStr !== lastDate) {
                formatted.push({
                    type: 'date',
                    dateSeparator: dateStr,
                    id: `date-${dateStr}-${msg.timestamp}`
                });
                lastDate = dateStr;
            }

            formatted.push(msg);
        });

        return formatted;
    }, [pinnedMessages]);


    return (
        <Modal
            visible={visible}
            transparent
            animationType='slide'
            onRequestClose={onClose}>
            <Pressable
                style={styles.backdrop}
                onPress={onClose}>
                <View
                    style={[styles.container, { paddingBottom: insets.bottom }]}
                    onStartShouldSetResponder={() => false}>
                    <View style={styles.header}>
                        <TouchableOpacity
                            onPress={onClose}
                            style={styles.closeButton}
                            activeOpacity={0.7}>
                            <CloseIcon width={24} height={24} color="white" />
                        </TouchableOpacity>
                        <TextPrimary className='text-lg text-white font-semibold'>
                            {pinnedMessages.length} Pinned Message{pinnedMessages.length !== 1 ? 's' : ''}
                        </TextPrimary>
                        <View style={styles.closeButton} />
                    </View>

                    <ScrollView
                        style={styles.scrollView}
                        contentContainerStyle={styles.scrollContent}
                        showsVerticalScrollIndicator={false}>
                        {pinnedMessages.length === 0 ? (
                            <View style={styles.emptyState}>
                                <TextPrimary className='text-base text-txt-dm-secondary font-regular text-center'>
                                    No pinned messages
                                </TextPrimary>
                            </View>
                        ) : (
                            formattedMessages.map((item) => {
                                if ('type' in item && item.type === 'date') {
                                    return <DateSeparator key={item.id} date={item.dateSeparator} />;
                                }

                                const msg = item as ReduxMessage;

                                if (msg.type === 'forwarded') {
                                    return (
                                        <View key={msg.id}>
                                            <ForwardedMessage
                                                senderName={msg.senderName}
                                                senderAvatar={msg.senderAvatar}
                                                content={msg.content}
                                                timestamp={new Date(msg.timestamp).toLocaleTimeString('en-US', {
                                                    hour: 'numeric',
                                                    minute: '2-digit',
                                                    hour12: true
                                                })}
                                                isRead={msg.isRead}
                                                onPress={() => {
                                                    onMessagePress(msg);
                                                    onClose();
                                                }}
                                                onLongPress={(e) => handleMessageLongPress(msg, e)}
                                            />
                                        </View>
                                    );
                                }

                                const repliedMessage = msg.replyTo
                                    ? formattedMessages.find((m): m is ReduxMessage =>
                                        'id' in m && m.id === msg.replyTo
                                    )
                                    : undefined;

                                return (
                                    <MessageBubble
                                        key={msg.id}
                                        text={msg.content}
                                        timestamp={new Date(msg.timestamp).toLocaleTimeString('en-US', {
                                            hour: 'numeric',
                                            minute: '2-digit',
                                            hour12: true
                                        })}
                                        isSent={msg.isSent || false}
                                        isRead={msg.isRead}
                                        isEdited={msg.isEdited}
                                        linkPreview={msg.linkPreview ? {
                                            url: msg.linkPreview.url,
                                            title: msg.linkPreview.title,
                                            description: msg.linkPreview.description || '',
                                            siteName: msg.linkPreview.siteName,
                                            imageUrl: msg.linkPreview.imageUrl
                                        } : undefined}
                                        replyTo={msg.replyTo}
                                        repliedMessage={repliedMessage ? {
                                            id: repliedMessage.id,
                                            content: repliedMessage.content,
                                            senderName: repliedMessage.senderName,
                                            senderId: repliedMessage.senderId
                                        } : undefined}
                                        currentUserId={currentUserId}
                                        reactions={msg.reactions}
                                        onPress={() => {
                                            onMessagePress(msg);
                                            onClose();
                                        }}
                                        onLongPress={(e) => handleMessageLongPress(msg, e)}
                                    />
                                );
                            })
                        )}
                    </ScrollView>

                    <View style={{
                        backgroundColor: COLORS.bottomSheetBg,
                        borderTopWidth: 1,
                        borderTopColor: COLORS.brdrPrimaryDm,
                    }}
                        className='items-center justify-center px-4 py-3'>
                        <TouchableOpacity
                            onPress={() => {
                                onUnpinAll();
                                onClose();
                            }}
                            activeOpacity={0.7}>
                            <TextPrimary style={{ marginTop:8 }} className='text-[17px] text-white font-regular'>
                                Unpin all messages
                            </TextPrimary>
                        </TouchableOpacity>
                    </View>
                </View>
            </Pressable>

            <PinnedMessageContextMenu
                visible={contextMenuVisible}
                onClose={() => {
                    setContextMenuVisible(false);
                    setSelectedMessage(null);
                    setContextMenuPosition(undefined);
                }}
                onShowMessage={handleShowMessage}
                onUnpin={handleUnpin}
                position={contextMenuPosition}
            />
        </Modal>
    );
}

const styles = StyleSheet.create({
    backdrop: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'flex-end'
    },
    container: {
        backgroundColor: COLORS.bottomSheetBg,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        height: SCREEN_HEIGHT * 0.92,
        paddingTop: 16,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.brdrPrimaryDm,
    },
    closeButton: {
        width: 24,
        height: 24,
        alignItems: 'center',
        justifyContent: 'center',
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: 16,
        paddingTop: 16,
        paddingBottom: 16,
        backgroundColor:COLORS.primaryBg,
        flexGrow: 1,
    },
    unpinAllButton: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyState: {
        paddingVertical: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
