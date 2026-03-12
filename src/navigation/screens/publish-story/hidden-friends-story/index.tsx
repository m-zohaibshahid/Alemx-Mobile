import React, { useMemo, useState } from "react"
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  TextInput,
  StatusBar,
  ListRenderItemInfo,
} from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { useNavigation } from "@react-navigation/native"
import BackIcon from "assets/svgs/arrow-left.svg"
import SearchIcon from "assets/svgs/search-icon.svg"
interface User {
  id: string
  name: string
  avatar: string
}

const mockUsers: User[] = [
  { id: "1", name: "Eli Navarro", avatar: "https://i.pravatar.cc/150?img=1" },
  { id: "2", name: "Marco Bellamy", avatar: "https://i.pravatar.cc/150?img=2" },
  { id: "3", name: "Adrian Walker", avatar: "https://i.pravatar.cc/150?img=3" },
]

const HiddenFriendStory: React.FC = () => {
  const navigation = useNavigation()
  const [selectedUsers, setSelectedUsers] = useState<Set<string>>(new Set(["2", "5"]))
  const [searchQuery, setSearchQuery] = useState("")

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return mockUsers
    return mockUsers.filter((u) => u.name.toLowerCase().includes(q))
  }, [searchQuery])

  const toggleUserSelection = (userId: string) => {
    setSelectedUsers((prev) => {
      const next = new Set(prev)
      if (next.has(userId)) next.delete(userId)
      else next.add(userId)
      return next
    })
  }

  const renderUserItem = ({ item }: ListRenderItemInfo<User>) => {
    const isSelected = selectedUsers.has(item.id)
    return (
      <TouchableOpacity
        activeOpacity={0.75}
        onPress={() => toggleUserSelection(item.id)}
        className="flex-row items-center py-3 border-b border-slate-800 px-4"
      >
        <Image source={{ uri: item.avatar }} className="w-11 h-11 rounded-full mr-3" />
        <Text className="flex-1 text-white text-base font-medium">{item.name}</Text>

        {/* Radio */}
        <View
          className={`w-6 h-6 rounded-full border-2 items-center justify-center ${
            isSelected ? "border-red-500 bg-red-500" : "border-slate-500"
          }`}
        >
          {isSelected && <View className="w-2 h-2 rounded-full bg-white" />}
        </View>
      </TouchableOpacity>
    )
  }

  return (
    <SafeAreaView className="flex-1 bg-[#131420]">
      <StatusBar barStyle="light-content" backgroundColor="#131420" />

    {/* Header */}
<View className="flex-row items-center justify-center px-4 py-3 relative">
  {/* Back Button */}
  <TouchableOpacity
    onPress={() => (navigation as any).goBack?.()}
    className="absolute left-4 p-2"
    activeOpacity={0.7}
  >
    <BackIcon width={20} height={20} color="#ffffff" />
  </TouchableOpacity>

  {/* Center Title */}
  <Text className="text-white text-lg font-semibold text-center">
    Authors I've hidden
  </Text>
</View>

      {/* Users list */}
      <FlatList
        data={filteredUsers}
        renderItem={renderUserItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 140 }}
        keyboardShouldPersistTaps="handled"
      />

  
    </SafeAreaView>
  )
}

export default HiddenFriendStory
