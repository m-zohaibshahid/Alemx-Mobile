import React, { useEffect, useRef, useState } from 'react';
import { View, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import FastImage from 'react-native-fast-image';
import TextPrimary from 'components/typography/text-primary';
import type { Message as ReduxMessage } from 'store/redux/chatSlice';
import { COLORS } from 'lib/colors';
import CloseIcon from 'assets/svgs/close.svg';

interface PinnedMessagesProps {
    pinnedMessages: ReduxMessage[];
    onMessagePress: (message: ReduxMessage) => void;
    onMessageLongPress: (message: ReduxMessage, event: any) => void;
    onSectionLongPress?: () => void;
    onUnpin: (messageId: string) => void;
    currentUserId: string | null;
}

const AUTO_SCROLL_INTERVAL = 5000; 

export function PinnedMessages({
    pinnedMessages,
    onMessagePress,
    onMessageLongPress,
    onSectionLongPress,
    onUnpin,
    currentUserId
}: PinnedMessagesProps) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const slideAnim = useRef(new Animated.Value(0)).current;
    const intervalRef = useRef<NodeJS.Timeout | null>(null);
    const animationRef = useRef(0);

    const hasMultiplePins = pinnedMessages.length > 1;
    const MESSAGE_HEIGHT = 62; 

    useEffect(() => {
        if (hasMultiplePins && pinnedMessages.length > 0) {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }

            intervalRef.current = setInterval(() => {
                setCurrentIndex((prevIndex) => {
                    const nextIndex = (prevIndex + 1) % pinnedMessages.length;

                    animationRef.current = animationRef.current + 1;
                    const targetValue = -animationRef.current * MESSAGE_HEIGHT;

                    Animated.timing(slideAnim, {
                        toValue: targetValue,
                        duration: 300,
                        useNativeDriver: true,
                    }).start(() => {
                        if (animationRef.current >= pinnedMessages.length) {
                            animationRef.current = animationRef.current - pinnedMessages.length;
                            slideAnim.setValue(-animationRef.current * MESSAGE_HEIGHT);
                        }
                    });

                    return nextIndex;
                });
            }, AUTO_SCROLL_INTERVAL);

            return () => {
                if (intervalRef.current) {
                    clearInterval(intervalRef.current);
                }
            };
        } else {
            slideAnim.setValue(0);
            setCurrentIndex(0);
            animationRef.current = 0;
        }
    }, [hasMultiplePins, pinnedMessages.length, slideAnim, MESSAGE_HEIGHT]);

    useEffect(() => {
        setCurrentIndex(0);
        slideAnim.setValue(0);
        animationRef.current = 0;
    }, [pinnedMessages.length, slideAnim]);

    if (pinnedMessages.length === 0) {
        return null;
    }

    const getMessageImage = (message: ReduxMessage) => {
        if (message.mediaUrl) {
            return message.mediaUrl;
        }
        if (message.type === 'image' && message.linkPreview?.imageUrl) {
            return message.linkPreview.imageUrl;
        }
        return null;
    };

    return (
        <View style={styles.container}>
            <TouchableOpacity
                style={styles.pinnedSection}
                onLongPress={onSectionLongPress}
                activeOpacity={1}
                delayLongPress={500}>


                {hasMultiplePins ? (
                    <View style={styles.paginationVerticalLine}>
                        {pinnedMessages.map((_, index) => (
                            <View
                                key={index}
                                style={[
                                    styles.paginationLineSegment,
                                    index === currentIndex && styles.paginationLineSegmentActive
                                ]}
                            />
                        ))}
                    </View>
                ) : (
                    <View style={styles.verticalLine} />
                )}
                <View style={styles.contentContainer}>
                    <View style={styles.messageContentWrapper}>
                        <Animated.View
                            style={[
                                styles.animatedContainer,
                                {
                                    transform: [{ translateY: slideAnim }]
                                }
                            ]}>
                            {[...pinnedMessages, ...pinnedMessages].map((message, index) => {
                                const imageUrl = getMessageImage(message);
                                const actualIndex = index % pinnedMessages.length;
                                const isCurrent = actualIndex === currentIndex && index < pinnedMessages.length;

                                return (
                                    <View key={`${message.id}-${index}`} style={styles.messageWrapper}>
                                        <TouchableOpacity
                                            style={styles.messageContainer}
                                            onPress={() => onMessagePress(message)}
                                            onLongPress={onSectionLongPress}
                                            activeOpacity={0.7}>
                                            <View style={styles.messageContent}>
                                                {imageUrl && (
                                                    <FastImage
                                                        source={{
                                                            uri: imageUrl,
                                                            priority: FastImage.priority.normal
                                                        }}
                                                        style={styles.thumbnail}
                                                        resizeMode={FastImage.resizeMode.cover}
                                                    />
                                                )}

                                                <View style={styles.textContainer}>
                                                    <View style={styles.labelContainer}>
                                                        <TextPrimary className='text-sm text-white font-regular'>
                                                            {hasMultiplePins ? `Pinned Message #${actualIndex + 1}` : 'Pinned Message'}
                                                        </TextPrimary>
                                                    </View>

                                                    <TextPrimary
                                                        className='text-base text-white font-regular'
                                                        numberOfLines={1}
                                                        ellipsizeMode='tail'>
                                                        {message.content}
                                                    </TextPrimary>
                                                </View>
                                            </View>
                                        </TouchableOpacity>

                                        {isCurrent && (
                                            <TouchableOpacity
                                                style={styles.closeButton}
                                                onPress={() => onUnpin(message.id)}
                                                activeOpacity={0.7}>
                                                <CloseIcon width={20} height={20} color="white" />
                                            </TouchableOpacity>
                                        )}
                                    </View>
                                );
                            })}
                        </Animated.View>
                    </View>

                </View>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: COLORS.bottomSheetBg,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.brdrPrimaryDm,
    },
    pinnedSection: {
        flexDirection: 'row',
        height: 62,
        paddingHorizontal: 16,
        alignItems: 'center',
    },
    verticalLine: {
        width: 2,
        backgroundColor: '#FFFFFF',
        marginRight: 12,
        borderRadius: 1.5,
        height: 38,
    },
    contentContainer: {
        flex: 1,
        height: 62,
        flexDirection: 'row',
        alignItems: 'center',
    },
    messageContentWrapper: {
        flex: 1,
        height: 62,
        overflow: 'hidden',
    },
    animatedContainer: {
        flexDirection: 'column',
    },
    messageWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        height: 62,
        justifyContent: 'space-between',
    },
    messageContainer: {
        flex: 1,
    },
    messageContent: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    thumbnail: {
        width: 40,
        height: 40,
        borderRadius: 4,
        marginRight: 12,
    },
    textContainer: {
        flex: 1,
    },
    labelContainer: {
        marginBottom: 4,
    },
    closeButton: {
        padding: 8,
        marginLeft: 8,
    },
    paginationVerticalLine: {
        width: 2,
        height: 38,
        marginLeft: 2,
        flexDirection: 'column',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginRight: 12,

    },
    paginationLineSegment: {
        width: 2,
        flex: 1,
        backgroundColor: 'rgba(255, 255, 255, 0.3)',
        borderRadius: 1,
        marginVertical: 1,
    },
    paginationLineSegmentActive: {
        backgroundColor: '#FFFFFF',
    },
});
