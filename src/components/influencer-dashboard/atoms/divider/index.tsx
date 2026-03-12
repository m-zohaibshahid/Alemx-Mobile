import React from "react";
import { View } from "react-native";

interface DividerProps {
    height?: number;
    color?: string;
    marginVertical?: number;
    marginHorizontal?: number;
    marginTop?: number;
    marginBottom?: number;
}

function Divider({
    height = 1,
    color = "rgba(255, 255, 255, 0.05)",
    marginVertical = 0,
    marginHorizontal = 0,
    marginTop = 32,
    marginBottom,
}: DividerProps) {
    return (
        <View
            className={`w-full`}
            style={{
                height,
                backgroundColor: color,
                marginVertical,
                marginHorizontal,
                marginTop,
                marginBottom,
            }}
        />
    );
};

export default Divider;
