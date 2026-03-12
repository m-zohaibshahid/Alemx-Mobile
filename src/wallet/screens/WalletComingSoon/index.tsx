import React, { useState } from "react";
import { StyleSheet, Dimensions, View, Text, TouchableOpacity, Image } from "react-native";
import { AppView } from "wallet/common/components";
import { COLORS } from "lib/colors";
import AlemxLogo from 'assets/svgs/alemx_logo.svg';
import BackArrow from 'assets/svgs/back_white_arrow.svg';
import BellIcon from 'assets/svgs/bell_icon.svg';
import IconButton from "components/icon-button";
import topBar from 'assets/images/top_bar.png';
import { useNavigation } from "@react-navigation/native";
import NotifyToast from "components/notify-pop-up";

const { width } = Dimensions.get('window');

export const WalletCommingSoon = () => {
    const navigation = useNavigation();
    const [isModalVisible, setIsModalVisible] = useState(false);

    const handleGoBack = () => {
        navigation.goBack();
    }

    const triggerToast = () => {
        setIsModalVisible(true);
        setTimeout(() => setIsModalVisible(false), 100);
    };

    return (
        <AppView style={styles.container}>
            <View style={styles.header}>
                <IconButton onPress={handleGoBack}>
                    <BackArrow width={20} height={20} />
                </IconButton>
                <AlemxLogo width={86} height={22} />
                <View />
            </View>

            <View style={styles.imageWrapper}>
                <Image
                    source={topBar}
                    style={styles.topBarImage}
                />

                <TouchableOpacity activeOpacity={0.6} style={styles.btnContainer} onPress={triggerToast}>
                    <BellIcon />
                    <Text style={styles.notifyText}>NOTIFY ME</Text>
                </TouchableOpacity>
            </View>

            <NotifyToast visible={isModalVisible} />

        </AppView>
    );
};

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 12
    },
    comingText: {
        fontSize: 32,
        fontWeight: '600',
        textAlign: 'center',
        color: COLORS.white,
        zIndex: 99
    },
    progressBar: {
        height: 13,
        width: 253,
        backgroundColor: '#281115',
        borderRadius: 10,
        overflow: 'hidden',
        marginBottom: 10,
    },
    progress: {
        height: '100%',
        backgroundColor: '#9A2337',
        borderRadius: 10,
    },
    container: {
        flex: 1,
        paddingTop: 70,
        backgroundColor: COLORS.bottomSheetBg,
    },
    imageWrapper: {
        width: '100%',
        position: 'relative',
        marginBottom: 140
    },
    topBarImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    btnContainer: {
        position: 'absolute',
        top: '70%',
        left: '46%',
        transform: [{ translateX: -50 }, { translateY: -20 }],
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: '#9A2337',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 8,
    },
    notifyText: {
        color: COLORS.white,
        fontSize: 14,
        fontWeight: '600',
    },
});

