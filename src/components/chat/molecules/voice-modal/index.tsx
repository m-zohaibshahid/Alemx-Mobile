import { Avatar } from 'components/chat/atoms/avatar';
import React, { Dispatch, SetStateAction } from 'react';
import { Modal, StyleSheet, TouchableOpacity, View } from 'react-native';
import PlayVoiceIcon from 'assets/svgs/search-feed/reels-play.svg';
import PauseVoiceIcon from 'assets/svgs/pause-reels.svg';
import MuteMusicIcon from 'assets/svgs/mute-sound.svg';
import { BlurView } from '@react-native-community/blur';
import UnMuteMusicIcon from 'assets/svgs/sound-icon.svg';

interface VoiceModalProps {
    visible: boolean;
    imageUri: string | null;
    position: { x: number; y: number; width: number; height: number } | null;
    onClose: () => void;
    isMuteSound: boolean;
    setIsMuteSound: Dispatch<SetStateAction<boolean>>;
    playVideo: boolean;
    setPlayVideo: Dispatch<SetStateAction<boolean>>;
}

const MODAL_SIZE = 200;

export function VoiceModal({
    visible,
    imageUri,
    position,
    onClose,
    isMuteSound,
    setIsMuteSound,
    playVideo,
    setPlayVideo,
}: VoiceModalProps) {

    if (!position || !imageUri) return null;
    const left = position.x + position.width / 2 - MODAL_SIZE / 6;
    const top = position.y - MODAL_SIZE - (-28);

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onClose}
        >
            <View style={styles.overlay}>
                <TouchableOpacity
                    style={{ flex: 1 }}
                    activeOpacity={1}
                    onPress={onClose}
                />
                <View style={[styles.imageContainer, { left: left, top: top }]} >
                    {imageUri !== '' ? (
                        <Avatar uri={imageUri} size={MODAL_SIZE} />
                    ) : (
                        <View style={styles.placeholder} />
                    )}
                    <TouchableOpacity
                        style={styles.reelIcon}
                        activeOpacity={0.5}
                        onPress={() => setPlayVideo(prev => !prev)}
                    >
                        {playVideo ? (
                            <PauseVoiceIcon width={31} height={35} />
                        ) : (
                            <PlayVoiceIcon width={31} height={35} />
                        )}
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={() => setIsMuteSound(prev => !prev)}                     >
                        <BlurView
                            style={styles.blurContainer}
                            blurType="dark"
                            blurAmount={15}
                            reducedTransparencyFallbackColor="rgba(0,0,0,0.2)"
                        >
                            {isMuteSound ? (
                                <UnMuteMusicIcon width={14} height={10} />
                            ) : (
                                <MuteMusicIcon width={14} height={10} />
                            )}
                        </BlurView>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
};

export default VoiceModal;

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
    },
    placeholder: {
        width: MODAL_SIZE,
        height: MODAL_SIZE,
        borderRadius: MODAL_SIZE / 2,
        backgroundColor: 'FFFFFF1A',
    },
    imageContainer: {
        position: 'absolute',
        width: MODAL_SIZE,
        height: MODAL_SIZE,
        borderRadius: MODAL_SIZE / 2,
        overflow: 'hidden',
    },
    reelIcon: {
        position: 'absolute',
        left: '50%',
        top: '50%',
        transform: [
            { translateX: -31 / 2 },
            { translateY: -35 / 2 },
        ],
    },
    blurContainer: {
        position: 'absolute',
        left: '59%',
        top: '95%',
        width: 24,
        height: 24,
        borderRadius: 12,
        overflow: 'hidden',
        alignItems: 'center',
        justifyContent: 'center',
        transform: [
            { translateX: -30 },
            { translateY: -30 },
        ],
    },
});
