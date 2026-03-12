import React, { forwardRef } from 'react';
import { View, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import EmojiIcon from 'assets/svgs/emoji-smile.svg';
import BackArrow from 'assets/svgs/arrow-left.svg';
import { COLORS } from 'lib/colors';
import SendIcon from 'assets/svgs/send-message-reels.svg';
import IconButton from 'components/icon-button';

interface MessageTextInputProps {
    value: string;
    onChangeText: (text: string) => void;
    onEmojiPress: () => void;
    onClose: () => void;
    handleSave: () => void;
}

export const MessageTextInput = forwardRef<TextInput, MessageTextInputProps>(
    ({ value, onChangeText, onEmojiPress, onClose, handleSave }, ref) => {
        return (
            <View className='flex-1 flex-row items-center justify-between gap-[12px]'>
                <IconButton style={styles.backIcon} onPress={onClose}>
                    <BackArrow width={22} height={24} />
                </IconButton>
                <View
                    className="flex-1 flex-row items-center rounded-full px-4"
                    style={[styles.inputContainer, { height: 44 }]}
                >
                    <TextInput
                        ref={ref}
                        value={value}
                        onChangeText={onChangeText}
                        placeholder="Add a caption..."
                        placeholderTextColor={COLORS.gray50}
                        className="flex-1 text-white text-base font-inter font-regular pr-2"
                        maxLength={1000}
                        blurOnSubmit={false}
                        style={styles.inputBar}
                    />

                    <TouchableOpacity
                        onPress={onEmojiPress}
                        activeOpacity={0.7}
                        className="ml-2"
                    >
                        <EmojiIcon color="white" width={18} height={18} />
                    </TouchableOpacity>
                </View>

                <TouchableOpacity
                    style={styles.sendButton}
                    activeOpacity={0.7}
                    onPress={handleSave}
                >
                    <View
                        style={styles.sendIconCircle}
                    >
                        <SendIcon width={24} height={24} />
                    </View>
                </TouchableOpacity>
            </View>
        );
    }
);

const styles = StyleSheet.create({
    backIcon: {
        width: 38,
        height: 38,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
    },
    sendButton: {
        width: 38,
        height: 38,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        borderColor: COLORS.pink70,
        shadowColor: COLORS.pink70,
        backgroundColor: 'transparent',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 6,
        elevation: 6,
        borderWidth: 2,
    },
    sendIconCircle: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: COLORS.pink70,
        alignItems: 'center',
        justifyContent: 'center',
    },
    inputContainer: {
        backgroundColor: 'rgba(255, 255, 255, 0.10)',
        borderWidth: 1,
        borderColor: COLORS.silver90,
    },
    inputBar: {
        paddingVertical: 0,
        textAlignVertical: 'center',
    },
});
