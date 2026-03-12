import { useState } from "react";
import { Text, TouchableOpacity } from "react-native";
interface TabButtonProps {
    label: string;
    value: string;
}
const TabButton = ({ label, value }: TabButtonProps) => {
    const [activeTab, setActiveTab] = useState("year")
    const isActive = activeTab === value
    return (
        <TouchableOpacity
            className={`flex-1 py-3 rounded-xl ${isActive ? "bg-slate-800" : "bg-transparent"
                }`}
            onPress={() => setActiveTab(value)}
        >

            <Text
                className={`text-center text-sm font-semibold ${isActive ? "text-white" : "text-slate-400"
                    }`}
            >
                {label}
            </Text>
        </TouchableOpacity>
    )
}

export default TabButton;