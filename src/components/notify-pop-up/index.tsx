import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet } from "react-native";
import TickIcon from "assets/svgs/tick-icon.svg";
import { COLORS } from "lib/colors";

interface ToastProps {
    visible: boolean;
    message?: string;
    duration?: number;
}

const NotifyToast = ({ visible, duration = 2000 }: ToastProps) => {
    const slideAnim = useRef(new Animated.Value(-100)).current;

    useEffect(() => {
        if (visible) {
            Animated.timing(slideAnim, {
                toValue: 110,
                duration: 300,
                useNativeDriver: true,
            }).start();

            setTimeout(() => {
                Animated.timing(slideAnim, {
                    toValue: -100,
                    duration: 300,
                    useNativeDriver: true,
                }).start();
            }, duration);
        }
    }, [visible]);

    return (
        <Animated.View
            style={[
                styles.toastContainer,
                { transform: [{ translateY: slideAnim }] },
            ]}
        >
            <TickIcon width={30} height={30} />
        </Animated.View>
    );
};

export default NotifyToast; 

const styles = StyleSheet.create({
    toastContainer: {
        position: "absolute",
        top: 0,
        alignSelf: "center",
        width: 80,
        height: 80,
        backgroundColor: COLORS.deepRed,
        borderRadius: 16,
        justifyContent: "center",
        alignItems: "center",
        elevation: 5,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        borderWidth: 1,
        borderColor: COLORS.dartWhite,
    },
});
