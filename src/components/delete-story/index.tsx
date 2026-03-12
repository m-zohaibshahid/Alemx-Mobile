import { Text, View, TouchableOpacity, StyleSheet } from "react-native"
import React from "react"
import { Platform } from "react-native"

interface DeleteStoryModalProps {
    onCancel: () => void,
    onDelete: () => void,
    message?: string,
}

const DeleteStoryModal = ({ onCancel, onDelete, message }: DeleteStoryModalProps) => {
    return (
        <View 
            className="absolute inset-0 bg-black/60 justify-center items-center"
            style={styles.modalOverlay}
            pointerEvents="box-none"
        >
            <View 
                className="bg-[#2F3142E5] rounded-2xl w-[268px]"
                style={styles.modalContent}
                pointerEvents="box-none"
            >
                <View className="py-6 px-4">
                    <Text className="text-white font-int-menium text-center text-base">
                        {message || "Do you want to delete\nthis story?" }
                    </Text>
                </View>

                <View className="flex-row border-t border-[#FFFFFF1A] h-11">
                    <TouchableOpacity
                        onPress={onCancel}
                        className="flex-1 justify-center items-center"
                        style={styles.button}
                        activeOpacity={0.7}
                    >
                        <Text className="text-white text-sm font-int-medium">Cancel</Text>
                    </TouchableOpacity>

                    <View className="w-px bg-[#FFFFFF1A]" />

                    <TouchableOpacity
                        className="flex-1 justify-center items-center"
                        onPress={onDelete}
                        style={styles.button}
                        activeOpacity={0.7}
                    >
                        <Text className="text-[#FF8000] text-sm font-int-medium">Delete</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    modalOverlay: {
        zIndex: 9999,
        ...(Platform.OS === 'ios' && {
            elevation: 0,
        }),
    },
    modalContent: {
        zIndex: 10000,
        ...(Platform.OS === 'ios' && {
            elevation: 0,
        }),
    },
    button: {
        zIndex: 10001,
        ...(Platform.OS === 'ios' && {
            elevation: 0,
        }),
    },
})

export default DeleteStoryModal