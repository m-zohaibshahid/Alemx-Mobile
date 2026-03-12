"use client"

import React, { useMemo, useState } from "react"
import { Text, View, ScrollView, TouchableOpacity, TextInput, Image } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { useNavigation } from "@react-navigation/native"

// Icons
import Eye from "assets/svgs/view-icon.svg"
import Heart from "assets/svgs/heart.svg"
import Share2 from "assets/svgs/shareIcon.svg"
import ChevronLeft from "assets/svgs/arrow-left.svg"
import Users from "assets/svgs/user-group-icon.svg"
import SearchIcon from "assets/svgs/search-icon.svg"
// import Document from "assets/svgs/document-icon.svg"
// Types
interface User {
    id: string
    name: string
    avatar: string
    status?: "online" | "offline"
}

// Mock Data
const likedByUsers: User[] = [
    { id: "1", name: "Eli Navarro", avatar: "https://i.pravatar.cc/150?img=1", status: "online" },
    { id: "2", name: "Marco Bellamy", avatar: "https://i.pravatar.cc/150?img=2" },
    { id: "3", name: "Adrian Walker", avatar: "https://i.pravatar.cc/150?img=3", status: "online" },
    { id: "4", name: "Keira Holt", avatar: "https://i.pravatar.cc/150?img=4" },
    { id: "5", name: "Naomi Rivers", avatar: "https://i.pravatar.cc/150?img=5" },
    { id: "6", name: "Aya Chen", avatar: "https://i.pravatar.cc/150?img=6" },
    { id: "7", name: "Mira Alston", avatar: "https://i.pravatar.cc/150?img=7" },
    { id: "8", name: "Leo Tanaka", avatar: "https://i.pravatar.cc/150?img=8", status: "online" },
    { id: "9", name: "Jordan Price", avatar: "https://i.pravatar.cc/150?img=9" },
]

const repostUsers = [
    { id: "1", name: "Sarah Miles", avatar: "https://i.pravatar.cc/150?img=5", status: "online" },
    { id: "2", name: "Lucas Gray", avatar: "https://i.pravatar.cc/150?img=6" },
    { id: "3", name: "Amira Khan", avatar: "https://i.pravatar.cc/150?img=7" },
]

const StatusMenu = () => {
    const [activeTab, setActiveTab] = useState("views")
    const [searchQuery, setSearchQuery] = useState("")
    const navigation = useNavigation()

    const countryFlags = {
        Egypt: "🇪🇬",
        Morocco: "🇲🇦",
        Jordan: "🇯🇴",
        "Saudi Arabia": "🇸🇦",
        Tunisia: "🇹🇳",
        Turkey: "🇹🇷",
    }

    const cityFlags = {
        "Cairo, Egypt": "🇪🇬",
        "Amman, Jordan": "🇯🇴",
        "Casablanca, Morocco": "🇲🇦",
        "Rabat, Morocco": "🇲🇦",
        "Sousse, Tunisia": "🇹🇳",
    }

    const viewersByCountry = [
        { country: "Egypt", views: "8 129" },
        { country: "Morocco", views: "6 433" },
        { country: "Jordan", views: "6 025" },
        { country: "Saudi Arabia", views: "5 884" },
        { country: "Tunisia", views: "4 002" },
        { country: "Turkey", views: "274" },
    ]

    const viewersByCity = [
        { city: "Cairo, Egypt", views: "3 033" },
        { city: "Amman, Jordan", views: "2 831" },
        { city: "Casablanca, Morocco", views: "2 450" },
        { city: "Rabat, Morocco", views: "1 905" },
        { city: "Sousse, Tunisia", views: "1 900" },
    ]

    const filteredUsers = likedByUsers.filter((user) =>
        user.name.toLowerCase().includes(searchQuery.toLowerCase())
    )

    const filteredRepostUsers = useMemo(() => {
        return repostUsers.filter((user) =>
            user.name.toLowerCase().includes(searchQuery.toLowerCase())
        )
    }, [searchQuery])

    return (
        <SafeAreaView className="flex-1 bg-[#131420]">
            {/* Header */}
            <View className="flex-row justify-between items-center px-4 py-3">
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <ChevronLeft width={24} height={24} color="#fff" />
                </TouchableOpacity>
                <Text className="text-white text-lg font-int-medium">Story stats</Text>
                <View className="w-6" />
            </View>

            {/* Tabs */}
            <View className="flex-row px-4 py-3 gap-4 border-b border-[#1e2330]">
                {["views", "likes", "reposts"].map((tab) => {
                    const icons = { views: Eye, likes: Heart, reposts: Share2 }
                    const names = { views: "Views", likes: "Likes", reposts: "Reposts" }
                    const Icon = icons[tab as keyof typeof icons]
                    return (
                        <TouchableOpacity
                            key={tab}
                            className={`flex-row items-center px-3 py-2 rounded-md gap-2 ${activeTab === tab ? "bg-[#1a1f2e]" : ""}`}
                            onPress={() => setActiveTab(tab)}
                        >
                            <Icon width={14} height={14} fill={activeTab === tab ? "#fff" : "#888"} color={activeTab === tab ? "#fff" : "#888"} />
                            <Text className={`text-txt-lm-tertiary font-int-light ${activeTab === tab ? "text-white" : "text-gray-500"}`}>
                                {names[tab as keyof typeof names]}
                            </Text>
                        </TouchableOpacity>
                    )
                })}
            </View>

            {/* Content */}
            <ScrollView className="flex-1 px-4 pt-4" showsVerticalScrollIndicator={false}>
                {/* Views Tab */}
                {activeTab === "views" && (
                    <>
                        {/* Country */}
                        <View className="mb-8">
                            <Text className="text-white text-base font-semibold mb-4">Viewers by country</Text>
                            {viewersByCountry.map((item, index) => (
                                <View key={index} className="flex-row justify-between items-center py-3 border-b border-[#1e2330]">
                                    <View className="flex-row items-center gap-3">
                                        <Text className="text-2xl">{countryFlags[item.country as keyof typeof countryFlags]}</Text>
                                        <Text className="text-white text-sm font-medium">{item.country}</Text>
                                    </View>
                                    <Text className="text-gray-500 text-sm font-medium">{item.views}</Text>
                                </View>
                            ))}
                        </View>

                        {/* City */}
                        <View className="mb-8">
                            <Text className="text-white text-base font-semibold mb-4">Viewers by cities</Text>
                            {viewersByCity.map((item, index) => (
                                <View key={index} className="flex-row justify-between items-center py-3 border-b border-[#1e2330]">
                                    <View className="flex-row items-center gap-3">
                                        <Text className="text-2xl">{cityFlags[item.city as keyof typeof cityFlags]}</Text>
                                        <Text className="text-white text-sm font-medium">{item.city}</Text>
                                    </View>
                                    <Text className="text-gray-500 text-sm font-medium">{item.views}</Text>
                                </View>
                            ))}
                        </View>
                    </>
                )}

                {/* Likes Tab */}
                {activeTab === "likes" && (
                    <>
                        {/* Search */}
                        <View className="flex-row items-center mb-3">
                            <View className="flex-row flex-1 items-center bg-[#1a1f2e] rounded-full px-3 py-2 mr-2">
                                <SearchIcon width={18} height={18} color="#64748b" />
                                <TextInput
                                    value={searchQuery}
                                    onChangeText={setSearchQuery}
                                    placeholder="Search"
                                    placeholderTextColor="#64748b"
                                    className="flex-1 text-white text-sm ml-2 "
                                    returnKeyType="search"
                                />
                            </View>
                            {searchQuery.length > 0 && (
                                <TouchableOpacity onPress={() => setSearchQuery("")} activeOpacity={0.7}>
                                    <Text className="text-white text-sm font-medium">Cancel</Text>
                                </TouchableOpacity>
                            )}
                        </View>

                        {/* Likes List */}
                        <View className="mb-8">
                            {filteredUsers.map((user, index) => (
                                <View
                                    key={user.id}
                                    className={`flex-row justify-between items-center py-3 ${index !== filteredUsers.length - 1 ? "border-b border-[#1e2330]" : ""}`}
                                >
                                    <View className="flex-row items-center gap-3 flex-1">
                                        <View className="relative w-10 h-10 rounded-full overflow-hidden">
                                            <Image source={{ uri: user.avatar }} className="w-full h-full rounded-full" />

                                            {/* Heart Badge */}
                                            <View className="absolute bottom-0 right-0 bg-[#ff3b30] w-4 h-4 rounded-full justify-center items-center border-2 border-[#131420]">
                                                <Heart width={10} height={10} fill="#fff" />
                                            </View>

                                            {/* Online Dot */}
                                            {user.status === "online" && (
                                                <View className="absolute bottom-0 left-0 w-2.5 h-2.5 rounded-full bg-[#31a24c] border-2 border-[#131420]" />
                                            )}
                                        </View>

                                        <Text className="text-white text-sm font-medium">{user.name}</Text>
                                    </View>

                                    <Users width={18} height={18} color="#666" />
                                </View>
                            ))}
                        </View>
                    </>
                )}

                {/* Reposts Tab */}
                {activeTab === "reposts" && (
                    <>
                        {/* Search */}
                        <View className="flex-row items-center mb-3">
                            <View className="flex-row flex-1 items-center bg-[#1a1f2e] rounded-full px-3 py-2 mr-2">
                                <SearchIcon width={18} height={18} color="#64748b" />
                                <TextInput
                                    value={searchQuery}
                                    onChangeText={setSearchQuery}
                                    placeholder="Search"
                                    placeholderTextColor="#64748b"
                                    className="flex-1 text-white text-sm ml-2"
                                    returnKeyType="search"
                                />
                            </View>
                            {searchQuery.length > 0 && (
                                <TouchableOpacity onPress={() => setSearchQuery("")} activeOpacity={0.7}>
                                    <Text className="text-white text-sm font-medium">Cancel</Text>
                                </TouchableOpacity>
                            )}
                        </View>

                        {/* Repost List */}
                        <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
                            {filteredRepostUsers.length === 0 ? (
                                <View className="items-center mt-10">
                                    <Text className="text-gray-400 text-base">No reposts yet</Text>
                                </View>
                            ) : (
                                filteredRepostUsers.map((user, index) => (
                                    <View
                                        key={user.id}
                                        className={`flex-row items-center justify-between py-3 ${index !== filteredRepostUsers.length - 1 ? "border-b border-[#1e2330]" : ""}`}
                                    >
                                        <View className="flex-row items-center">
                                            <View className="relative w-10 h-10 rounded-full overflow-hidden">
                                                <Image source={{ uri: user.avatar }} className="w-full h-full rounded-full" />

                                                {/* Repost Badge */}
                                                <View className="absolute -bottom-0.5 -right-0.5 bg-[#3b82f6] w-4.5 h-4.5 rounded-full justify-center items-center border-2 border-[#131420]">
                                                    <Users width={10} height={10} color="#fff" />
                                                </View>

                                                {/* Online Dot */}
                                                {user.status === "online" && (
                                                    <View className="absolute -bottom-0.5 -left-0.5 w-2.5 h-2.5 rounded-full bg-[#31a24c] border-2 border-[#131420]" />
                                                )}
                                            </View>

                                            <Text className="text-white text-base font-medium ml-3">{user.name}</Text>
                                        </View>

                                        <Users width={18} height={18} color="#666" />
                                    </View>
                                ))
                            )}
                        </ScrollView>
                    </>
                )}
            </ScrollView>
        </SafeAreaView>
    )
}

export default StatusMenu
