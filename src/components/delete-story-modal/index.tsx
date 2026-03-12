import { Text, TouchableOpacity, View } from "react-native"
import React from "react"
import IconButton from "components/icon-button"

interface DeleteStoryModalProps {
    onCancel: () => void,
    onDelete: () => void,
    message?: string,
}

const DeleteStoryFilesModal = ({ onCancel, onDelete, message }: DeleteStoryModalProps) => {
    return (
        <View className="absolute inset-0 bg-black/60 justify-center items-center px-[10px]">
            <View className="flex-col w-full mt-[530px]">
                <View className="bg-[#2f3142]/90 rounded-2xl w-full">
                    <View className="h-[60px] justify-center items-center">
                        <Text className="text-white/60 font-int-menium text-center text-base">
                            Delete this story?
                        </Text>
                    </View>

                    <View className="border-t border-[#FFFFFF1A] h-[56px]">
                        <IconButton
                            className="flex-1 justify-center items-center"
                            onPress={onDelete}
                        >
                            <Text className="text-[#FF8000] text-[20px] font-int-medium">Delete</Text>
                        </IconButton>
                    </View>
                </View>
                <IconButton className="bg-[#2f3142]/90 rounded-2xl w-full h-[56px] justify-center items-center mt-2" onPress={onCancel}>
                    <Text className="text-[20px] text-white font-semibold">Cancel</Text>
                </IconButton>
            </View>
        </View>
    )
}

export default DeleteStoryFilesModal
