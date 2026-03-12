import { COLORS } from "lib/colors"
import React from "react"
import { View, Text, TouchableOpacity, TextInput, StyleSheet } from "react-native"
import ForwardBoxIcon from 'assets/svgs/forward-box.svg';
import CloseIcon from 'assets/svgs/close.svg';
import AttachmentIcon from 'assets/svgs/attachment_icon.svg';
import EmojiIcon from 'assets/svgs/emoji-icon.svg';
import SendIcon from 'assets/svgs/send-message-reels.svg';
import TextPrimary from "components/typography/text-primary";
import TextSecondary from "components/typography/text-secondary";

interface BottomSendMessageTabBarProps {
    handleCloseSheet?: () => void;
    messageText: string;
    setMessageText: (text: string) => void;
    handleSend: any;
    selectedContacts?: Set<string>;
    isFromVoiceScreen?: boolean;
    onAttachmentPress?: () => void;
}

export function BottomSendMessageTabBar({
    handleCloseSheet,
    messageText,
    setMessageText,
    handleSend,
    selectedContacts,
    isFromVoiceScreen = false,
    onAttachmentPress,
}: BottomSendMessageTabBarProps) {

    const hasSelectedContacts = selectedContacts?.size ?? 0;
    const isButtonActive = hasSelectedContacts > 0 || isFromVoiceScreen;

    return (
        <View style={[styles.bottomBar, { paddingBottom: isFromVoiceScreen === true ? 0 : 110 }]}>
            <View style={styles.bottomBarHeader}>
                <View style={styles.bottomBarInfoRow}>
                    <ForwardBoxIcon width={22} height={22} style={{ marginRight: 8 }} />
                    <View>
                        <TextPrimary style={styles.bottomBarText}>
                            Forward Message
                        </TextPrimary>
                        <TextSecondary style={styles.bottomBarFrom}>From Marco</TextSecondary>
                    </View>
                </View>
                {handleCloseSheet && (
                    <TouchableOpacity onPress={handleCloseSheet}>
                        <CloseIcon width={20} height={20} />
                    </TouchableOpacity>
                )}

            </View>

            <View style={styles.divider} />

            <View style={styles.inputContainer}>
                <TouchableOpacity style={styles.iconButton} onPress={onAttachmentPress}>
                    <AttachmentIcon width={24} height={24} />
                </TouchableOpacity>
                <View style={styles.textInputWrapper}>
                    <TextInput
                        style={styles.textInput}
                        placeholder="Write a message..."
                        placeholderTextColor={COLORS.gray05}
                        value={messageText}
                        onChangeText={setMessageText}
                        multiline
                    />
                    <TouchableOpacity style={styles.emojiButton}>
                        <EmojiIcon width={22} height={22} />
                    </TouchableOpacity>
                </View>
                <TouchableOpacity
                    style={[styles.sendButton, isButtonActive && styles.sendButtonSelected]}
                    onPress={handleSend}
                    activeOpacity={0.7}
                >
                    <View
                        style={[
                            styles.sendIconCircle,
                            isButtonActive && styles.sendIconCircleSelected
                        ]}
                    >
                        <SendIcon width={24} height={24} />
                    </View>
                </TouchableOpacity>
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    bottomBar: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: COLORS.primaryBg,
        borderTopWidth: 0.5,
        borderTopColor: COLORS.brdrPrimaryLm,
    },
    bottomBarHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: 8,
    },
    bottomBarInfoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        gap: 8,
    },
    bottomBarText: {
        fontFamily: 'Inter-SemiBold',
        fontSize: 15,
        color: COLORS.white,
    },
    bottomBarFrom: {
        fontFamily: 'Inter-Regular',
        fontSize: 14,
        color: COLORS.gray05,
        marginTop: -4
    },
    divider: {
        height: 0.5,
        backgroundColor: COLORS.brdrPrimaryLm,
        marginVertical: 8,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 8,
        gap: 8,
    },
    iconButton: {
        width: 32,
        height: 32,
        alignItems: 'center',
        justifyContent: 'center',
    },
    textInputWrapper: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.primaryBg,
        borderColor: '#3A3C4A',
        borderWidth: 1,
        borderRadius: 30,
        paddingRight: 12,
    },
    textInput: {
        flex: 1,
        paddingHorizontal: 16,
        paddingVertical: 16,
        fontFamily: 'Inter-Regular',
        fontSize: 15,
        color: COLORS.white,
        maxHeight: 100,
    },
    emojiButton: {
        width: 32,
        height: 32,
        alignItems: 'center',
        justifyContent: 'center',
    },
    sendButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'transparent',
        shadowColor: COLORS.black60,
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 6,
        elevation: 6,
        borderWidth: 2,
        borderColor: 'transparent',
    },
    sendButtonSelected: {
        borderColor: COLORS.pink70,
        shadowColor: COLORS.pink70,
        backgroundColor: 'transparent',
    },
    sendIconCircle: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: COLORS.black60,
        alignItems: 'center',
        justifyContent: 'center',
    },
    sendIconCircleSelected: {
        backgroundColor: COLORS.pink70,
    },
});
