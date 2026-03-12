import { COLORS } from "lib/colors"
import { StyleSheet } from "react-native"
import { View } from "react-native"
import { TouchableOpacity } from "react-native"
import DeleteWhiteIcon from 'assets/svgs/delete-white-icon.svg';
import UploadIcon from 'assets/svgs/upload-icon.svg';
import ForwardIcon from 'assets/svgs/forward-icon.svg';
import PinIcon from 'assets/svgs/pin.svg';
import UnpinIcon from 'assets/svgs/unpin.svg';

interface BottomSelectionBarProps {
    handleDeleteSelected: () => void;
    handleUploadSelected: () => void;
    handleForwardSelected: () => void;
    handlePinUnpinSelected?: () => void;
    hasPinnedChats?: boolean;
    showDeleteIcon?: boolean;
}

export function BottomSelectionBar({
    handleDeleteSelected,
    handleUploadSelected,
    handleForwardSelected,
    handlePinUnpinSelected,
    hasPinnedChats = false,
    showDeleteIcon = true,
}: BottomSelectionBarProps){
    return (
        <View style={styles.bottomBar}>
            {showDeleteIcon && (
                <TouchableOpacity
                    style={styles.actionButton}
                    onPress={handleDeleteSelected}>
                    <DeleteWhiteIcon width={18} height={20} />
                </TouchableOpacity>
            )}

            {handlePinUnpinSelected && (
                <TouchableOpacity
                    style={styles.actionButton}
                    onPress={handlePinUnpinSelected}>
                    {hasPinnedChats ? (
                        <UnpinIcon width={20} height={20} color="white" />
                    ) : (
                        <PinIcon width={20} height={20} color="white" />
                    )}
                </TouchableOpacity>
            )}

            <TouchableOpacity
            style={styles.actionButton}
                onPress={handleUploadSelected}>
                <UploadIcon width={20} height={20} />
            </TouchableOpacity>

            <TouchableOpacity
                style={styles.actionButton}
                onPress={handleForwardSelected}>
                <ForwardIcon width={22} height={22} />
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    bottomBar: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 90,
        backgroundColor: COLORS.primaryBg,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 40,
        borderTopWidth: 0.5,
        borderTopColor: COLORS.brdrPrimaryLm,
    },
    actionButton: {
        alignItems: 'center',
        justifyContent: 'center',
        width: 30,
        height: 30,
        marginBottom: 20,
    },
});
