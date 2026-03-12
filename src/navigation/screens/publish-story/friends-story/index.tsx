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
  { id: "4", name: "Keira Holt", avatar: "https://i.pravatar.cc/150?img=4" },
  { id: "5", name: "Naomi Rivers", avatar: "https://i.pravatar.cc/150?img=5" },
  { id: "6", name: "Aya Chen", avatar: "https://i.pravatar.cc/150?img=6" },
  { id: "7", name: "Mira Alston", avatar: "https://i.pravatar.cc/150?img=7" },
  { id: "8", name: "Leo Tanaka", avatar: "https://i.pravatar.cc/150?img=8" },
  { id: "9", name: "Jordan Price", avatar: "https://i.pravatar.cc/150?img=9" },
]

const FriendsStoryScreen: React.FC = () => {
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

  const handleClearAll = () => setSelectedUsers(new Set())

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
      <View className="flex-row items-center justify-between px-4 py-3">
        <TouchableOpacity
          onPress={() => (navigation as any).goBack?.()}
          className="p-2"
          activeOpacity={0.7}
        >
          <BackIcon width={20} height={20} color="#ffffff" />
        </TouchableOpacity>

        <Text className="text-white text-lg font-semibold">Close friends</Text>

        <TouchableOpacity onPress={handleClearAll} className="p-2">
          <Text className="text-white text-base font-medium">Clear all</Text>
        </TouchableOpacity>
      </View>

<View className="flex-row items-center mx-4 mt-3 mb-2">

  <View className="flex-row flex-1 items-center bg-blue-18 rounded-full px-3 py-2">

    <SearchIcon width={18} height={18} color="#64748b" />
    <TextInput
      value={searchQuery}
      onChangeText={setSearchQuery}
      placeholder="Search"
      placeholderTextColor="#64748b"
      className="flex-1 text-white text-base px-2 py-1"
      returnKeyType="search"
    />

  </View>

  {searchQuery.length > 0 && (
    <TouchableOpacity
      onPress={() => setSearchQuery("")}
      className="ml-2 px-1"
      activeOpacity={0.7}
    >
      <Text className="text-white text-base font-medium">Cancel</Text>
    </TouchableOpacity>
  )}
</View>
      <FlatList
        data={filteredUsers}
        renderItem={renderUserItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 140 }}
        keyboardShouldPersistTaps="handled"
      />
      <View className="absolute bottom-5 left-4 right-4">
        <TouchableOpacity
          activeOpacity={0.85}
          className="flex-row items-center justify-center bg-white py-4 rounded-xl"
        >
          <Text className="text-slate-900 text-base font-semibold">Add</Text>

          {selectedUsers.size > 0 && (
            <View className="ml-3 bg-slate-900 rounded-full min-w-[24px] h-6 flex-row items-center justify-center px-2">
              <Text className="text-white text-sm font-bold">{selectedUsers.size}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  )
}

export default FriendsStoryScreen
