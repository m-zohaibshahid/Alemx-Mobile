import TextPrimary from "components/typography/text-primary";
import TextSecondary from "components/typography/text-secondary";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import Close from "assets/svgs/close.svg";
import { COLORS } from "lib/colors";

type Props = {
    handleCloseSheet: () => void;
    onRequestPermissions?: () => Promise<any>;
};

export function ChatMediaEditorHeader({
    handleCloseSheet,
    onRequestPermissions,
}: Props) {
    return (
        <View style={styles.container} >
            <View style={styles.topTextContainer} >
                <TouchableOpacity
                    onPress={handleCloseSheet}
                    style={styles.closeButton}
                >
                    <Close />
                </TouchableOpacity>

                <TextPrimary style={styles.headingText}>
                    Gallery
                </TextPrimary>

                <View />
            </View>

            <View style={styles.bottomTextContainer}>
                <TextSecondary style={styles.textPrimary}>
                    You can choose which photos or videos will be accessible to the app.
                </TextSecondary>
                <TouchableOpacity
                    onPress={async () => {
                        await onRequestPermissions?.();
                    }}
                >
                    <TextPrimary style={styles.changeText}>Change</TextPrimary>
                </TouchableOpacity>
            </View>
        </View>
    )
};

const styles = StyleSheet.create({
    container: {
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    topTextContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 14,
    },
    textPrimary: {
        fontSize: 13,
        width: 253,
        lineHeight: 20,
    },
    closeButton: {
        width: 30,
        height: 30,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 20,
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        shadowColor: COLORS.black60,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 6,
        elevation: 5,
    },
    headingText: {
        color: COLORS.white,
        fontSize: 20,
        fontWeight: '500',
    },
    changeText: {
        color: COLORS.white,
        fontSize: 15,
        fontWeight: '400',
    },
    bottomTextContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    }
})
