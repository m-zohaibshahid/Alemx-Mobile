import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    Image,
    StyleSheet,
} from 'react-native';
import { StoryMusic } from 'navigation/screens/add-story';
import { BlurView } from '@react-native-community/blur';
import IconButton from 'components/icon-button';
import DeleteIcon from 'assets/svgs/delete-white-icon.svg';
import ReplaceIcon from 'assets/svgs/replace-reel.svg';

interface MusicDisplayComponentProps {
    music: StoryMusic | null;
    onReplace?: () => void;
    onDelete?: () => void;
    position?: {
        left?: number;
        bottom?: number;
    };
}

const MusicButtons: React.FC<MusicDisplayComponentProps> = ({
    music,
    onReplace,
    onDelete,
    position = { left: 0, bottom: 164 },
}) => {
    const musicInfo = music?.musicInfo;

    // Helper function to truncate text
    const truncateText = (text: string | undefined, maxLength: number = 20): string => {
        if (!text) return 'Unknown';

        const trimmedText = text.trim().split(/\s+/).slice(0, 3).join(' ');
        return trimmedText.length > maxLength ? trimmedText.slice(0, maxLength) + '...' : trimmedText;
    };

    // If no music is selected, don't render anything
    if (!music || !musicInfo) {
        return null;
    }

    return (
        <View
            className="absolute w-full h-[100px] flex-row items-center justify-center gap-[22px]"
            style={{ 
                left: position.left, 
                bottom: position.bottom,
                zIndex: 10000,
                elevation: 10000, // For Android
            }}
            pointerEvents="box-none"
        >
            {/* Music Info Card */}
            <TouchableOpacity style={styles.button}>
                <View style={styles.blurContainer}>
                    <BlurView
                        blurType="light"
                        blurAmount={20}
                        reducedTransparencyFallbackColor="white"
                        style={styles.blurView}
                    />

                    <View style={styles.content}>
                        <View>
                            <Image
                                source={{
                                    uri: musicInfo.cover_image || musicInfo.cover_image || 'https://t4.ftcdn.net/jpg/04/10/17/95/360_F_410179527_ExxSzamajaCtS16dyIjzBRNruqlU5KMA.jpg'
                                }}
                                style={styles.image}
                            />
                        </View>
                        <View>
                            <Text style={styles.title}>
                                {truncateText(musicInfo.name)}
                            </Text>
                            <Text style={styles.artist}>
                                {truncateText(musicInfo.artist || musicInfo.artist)}
                            </Text>
                        </View>
                    </View>
                </View>
            </TouchableOpacity>

            {/* Action Buttons */}
            <View className='flex-row items-center gap-[16px]' pointerEvents="auto">
                <TouchableOpacity 
                    onPress={(e) => {
                        e.stopPropagation();
                        console.log('🎵 Replace button pressed');
                        onReplace?.();
                    }} 
                    style={{ 
                        zIndex: 1001,
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                    activeOpacity={0.7}
                    hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
                >
                    <View pointerEvents="none">
                        <ReplaceIcon width={22} height={22} />
                    </View>
                    <Text className='text-white text-[14px]' pointerEvents="none">Replace</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                    onPress={(e) => {
                        e.stopPropagation();
                        console.log('🗑️ Delete button pressed');
                        onDelete?.();
                    }} 
                    style={{ 
                        zIndex: 1001,
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 4,
                    }}
                    activeOpacity={0.7}
                    hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
                >
                    <DeleteIcon width={16} height={17} pointerEvents="none" />
                    <Text className='text-white text-[14px]' pointerEvents="none">Delete</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    button: {
        borderRadius: 20,
        overflow: 'hidden',
    },
    blurContainer: {
        borderRadius: 20,
        overflow: 'hidden',
        position: 'relative',
    },
    blurView: {
        position: 'absolute',
        top: 0,
        left: 0,
        bottom: 0,
        right: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.30)',
    },
    content: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 12,
        borderRadius: 20,
        gap: 10,
    },
    image: {
        borderRadius: 8,
        width: 44,
        height: 44,
    },
    title: {
        fontSize: 15,
        color: '#FFF',
        fontWeight: '600',
    },
    artist: {
        color: 'rgba(255, 255, 255, 0.40)',
        fontSize: 14,
    },
});

export default MusicButtons;
