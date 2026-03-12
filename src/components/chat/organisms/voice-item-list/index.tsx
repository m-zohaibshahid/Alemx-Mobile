import { Avatar } from "components/chat/atoms/avatar";
import TextPrimary from "components/typography/text-primary";
import TextSecondary from "components/typography/text-secondary";
import { COLORS } from "lib/colors";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import PlayVoiceIcon from 'assets/svgs/search-feed/reels-play.svg';
import PauseVoiceIcon from 'assets/svgs/pause-reels.svg';
import SelectedIcon from 'assets/svgs/selected-icon.svg';
import UnSelectedIcon from 'assets/svgs/un-selected-icon.svg';
import { useRef } from "react";

export interface AvatarPosition {
    x: number;
    y: number;
    width: number;
    height: number;
}

export interface VoiceChat {
    id: string;
    name: string;
    avatar?: string;
    duration?: string;
    timestamp?: string;
    voiceUrl?: string;
    links?: string;
    url?: string;
}

interface VoiceListProps {
    chat: VoiceChat;
    onPressAvatar: (
        avatarUri: string | undefined,
        position: AvatarPosition,
    ) => void;
    currentTrackId: string | null;
    isPlaying: boolean;
    handlePlay: (item: VoiceChat) => void;
    isSelectionMode?: boolean;
    isSelected?: any;
    onToggleSelect?: any;
}

export function VoiceList({
    chat,
    onPressAvatar,
    currentTrackId,
    isPlaying,
    handlePlay,
    isSelectionMode,
    isSelected,
    onToggleSelect,
}: VoiceListProps) {

    const avatarRef = useRef<View>(null);
    const isItemPlaying = currentTrackId === chat.id && isPlaying;

    const handlePress = () => {
        avatarRef.current?.measure((x, y, width, height, pageX, pageY) => {
            onPressAvatar(chat.avatar, { x: pageX, y: pageY, width, height });
        });
    };

    return (
        <View style={styles.container}>
            <View style={styles.leftContainer}>
                {isSelectionMode && (
                    <TouchableOpacity
                        onPress={() => onToggleSelect && onToggleSelect(chat)}
                    >
                        {isSelected ? (
                            <SelectedIcon width={26} height={26} />
                        ) : (
                            <UnSelectedIcon width={26} height={26} />
                        )}
                    </TouchableOpacity>
                )}

                <View style={styles.leftSection}>
                    <TouchableOpacity
                        ref={avatarRef}
                        style={styles.imageContainer}
                        activeOpacity={0.5}
                        onPress={() => {
                            if (isSelectionMode) {
                                onToggleSelect?.(chat);
                            } else {
                                handlePress();
                            }
                        }}
                    >
                        {chat.avatar ? (
                            <Avatar
                                uri={chat.avatar}
                                size={32}
                                className='mr-3 relative'
                            />
                        ) : (
                            <View style={styles.placeholder} />
                        )}

                        <TouchableOpacity
                            style={styles.reelIcon}
                            activeOpacity={0.5}
                            onPress={() => handlePlay(chat)}
                        >
                            {isItemPlaying ? (
                                <PauseVoiceIcon width={12} height={13} />
                            ) : (
                                <PlayVoiceIcon width={12} height={13} />
                            )}
                        </TouchableOpacity>
                    </TouchableOpacity>

                    <View style={styles.textContainer}>
                        <TextPrimary className='text-sm text-white'>
                            {chat.name}
                        </TextPrimary>
                        <TextSecondary style={styles.secondaryText}>
                            {chat.duration}
                        </TextSecondary>
                    </View>
                </View>
            </View>

            <View>
                <TextSecondary style={styles.secondaryText}>
                    {chat.timestamp}
                </TextSecondary>
            </View>
        </View>
    );
};

export default VoiceList;

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 14,
        paddingVertical: 8,
    },
    imageContainer: {
        position: 'relative',
    },
    leftContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    leftSection: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    avatar: {
        marginRight: 12,
    },
    textContainer: {
        flexDirection: 'column',
    },
    primaryText: {
        fontSize: 14,
        fontFamily: 'Inter-Regular',
        color: COLORS.white,
    },
    secondaryText: {
        fontSize: 14,
    },
    reelIcon: {
        position: 'absolute',
        left: 10,
        top: 10,
    },
    placeholder: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: COLORS.gray40,
        marginRight: 12,
    },
});
