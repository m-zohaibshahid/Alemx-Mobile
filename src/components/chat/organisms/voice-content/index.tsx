import { FlashList } from "@shopify/flash-list"
import { StyleSheet, TouchableOpacity, View } from "react-native"
import VoiceList, { AvatarPosition, VoiceChat } from "../voice-item-list";
import { useCallback } from "react";
import { COLORS } from "lib/colors";
import TextPrimary from "components/typography/text-primary";

interface VoiceContentProps {
    isPlaying: boolean;
    currentTrackId: string | null;
    isSelectionMode?: boolean;
    voiceListRef?: any;
    filteredVoiceChats: VoiceChat[];
    handleVoiceLongPress: (item: VoiceChat, coords: { x: number; y: number }) => void;
    onPressAvatar: (
        avatarUri: string | undefined,
        position: AvatarPosition,
    ) => void;
    toggleVoiceSelection: (item: VoiceChat) => void;
    handlePlay: (item: VoiceChat) => void;
    selectedVoices: VoiceChat[];
}

export const VoiceContent = ({
    isPlaying,
    currentTrackId,
    isSelectionMode,
    voiceListRef,
    filteredVoiceChats,
    handleVoiceLongPress,
    onPressAvatar,
    toggleVoiceSelection,
    handlePlay,
    selectedVoices,
}: VoiceContentProps) => {

    const renderVoiceItem = useCallback(({ item }: { item: VoiceChat }) => {
        const handleLongPress = (e: any) => {
            e.target.measure((x: number, y: number, width: number, height: number, pageX: number, pageY: number) => {
                handleVoiceLongPress(item, { x: pageX + width, y: pageY });
            });
        };

        return (
            <View style={styles.voiceListContent}>
                <TouchableOpacity
                    activeOpacity={0.5}
                    onLongPress={handleLongPress}
                    onPress={() => isSelectionMode && toggleVoiceSelection(item)}
                >
                    <VoiceList
                        chat={item}
                        onPressAvatar={onPressAvatar}
                        currentTrackId={currentTrackId}
                        isPlaying={isPlaying}
                        handlePlay={handlePlay}
                        isSelectionMode={isSelectionMode}
                        isSelected={selectedVoices.some(v => v.id === item.id)}
                        onToggleSelect={toggleVoiceSelection}
                    />
                </TouchableOpacity>
            </View>
        );
    }, [handleVoiceLongPress, onPressAvatar, currentTrackId, isPlaying, handlePlay, isSelectionMode, selectedVoices, toggleVoiceSelection]);

        if (filteredVoiceChats.length === 0) {
        return (
            <View className='flex-1 items-center justify-center px-4'>
                <TextPrimary className='text-txt-dm-secondary text-center'>
                    No Voice found
                </TextPrimary>
            </View>
        )
    }

    return (
        <View style={{ flex: 1 }}>
            <FlashList
                ref={voiceListRef}
                data={filteredVoiceChats}
                keyExtractor={item => item.id}
                renderItem={renderVoiceItem}
                contentContainerStyle={styles.voiceListContainer}
            />
        </View>
    )
};

const styles = StyleSheet.create({
    voiceListContent: {
        borderBottomWidth: 0.5,
        borderColor: COLORS.brdrPrimaryLm,
    },
    voiceListContainer: {
        backgroundColor: COLORS.black90,
    },
});
