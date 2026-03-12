import React, { useState } from "react"
import { View, Text, TouchableOpacity } from "react-native"
import { BottomSheetModal } from "@gorhom/bottom-sheet"
import StyledSheetView from "components/styled/bootom-view"
import ClossIcon from "assets/svgs/close.svg"
import IconButton from "components/icon-button"

interface DonateSheetModalProps {
    donateSheetRef: React.RefObject<BottomSheetModal | null>
}

const DonateSheetModal = ({ donateSheetRef }: DonateSheetModalProps) => {
    const [amount, setAmount] = useState(0)
    const balance = 2980.53

    const addAmount = (value: number) => setAmount((prev) => prev + value)

    return (
        <BottomSheetModal
            ref={donateSheetRef}
            index={0}
            backgroundStyle={{ backgroundColor: "#16171F" }}
            handleIndicatorStyle={{ backgroundColor: "#3A3B45" }}
        >
            <StyledSheetView className="px-6 h-[500px] py-4">
                {/* Header */}
                <View className="relative flex-row items-center justify-center mb-6">
                    {/* Left cross icon */}
                    <IconButton
                        onPress={() => donateSheetRef.current?.dismiss()}
                        className="absolute left-0"
                    >
                        <ClossIcon />
                    </IconButton>

                    {/* Center title */}
                    <Text className="text-white text-[20px] font-medium font-int-medium text-center">
                        Donate to Jonathan
                    </Text>
                </View>


                {/* Amount */}
                <View className="items-center mb-4">
                    <Text className="text-[48px] text-white font-int-medium leading-none">
                        {amount}
                    </Text>
                    <Text className="text-gray-400 mt-1">USDT</Text>
                </View>

                {/* Buttons */}
                <View className="flex-row justify-center space-x-3 mb-6">
                    {[5, 10, 25].map((val) => (
                        <TouchableOpacity
                            key={val}
                            onPress={() => addAmount(val)}
                            className="px-5 py-2 bg-[#1F202A] rounded-full"
                        >
                            <Text className="text-white text-sm font-int-medium">+{val}</Text>
                        </TouchableOpacity>
                    ))}
                    <TouchableOpacity
                        onPress={() => setAmount(balance)}
                        className="px-5 py-2 bg-[#1F202A] rounded-full"
                    >
                        <Text className="text-white text-sm font-int-medium">Max</Text>
                    </TouchableOpacity>
                </View>

                {/* Balance */}
                <Text className="text-gray-400 text-sm mb-3 text-center">
                    Balance: <Text className="text-white">{balance.toLocaleString()} USDT</Text>
                </Text>

                {/* Token selector */}
                <TouchableOpacity className="flex-row items-center justify-between bg-[#1C1D28] px-4 py-4 rounded-xl mt-1">
                    <View>
                        <Text className="text-white font-int-medium">USDT</Text>
                        <Text className="text-gray-500 text-xs mt-1">Choose token</Text>
                    </View>
                    <Text className="text-gray-400">{">"}</Text>
                </TouchableOpacity>
            </StyledSheetView>
        </BottomSheetModal>
    )
}

export default DonateSheetModal
