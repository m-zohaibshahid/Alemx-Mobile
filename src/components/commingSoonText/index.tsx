import { COLORS } from "lib/colors";
import { StyleSheet, Text } from "react-native"
import { AppView } from "wallet/common/components"

export const ComingSoonText = () => {
    return (
        <AppView style={styles.container}>
            <Text style={styles.commingSoonText}>Coming Soon</Text>
        </AppView>
    )
};

const styles = StyleSheet.create({
    container: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    commingSoonText: {
        fontSize: 30,
        fontWeight: '700',
        marginTop: 30,
        color: COLORS.white,
    },
});
