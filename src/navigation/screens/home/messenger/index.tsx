import React, { useMemo } from 'react';
import { Text, View, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import type { RootState } from 'store/redux/reelDataSlice';
import LinearGradient from 'react-native-linear-gradient';
import MessageIcon from 'assets/svgs/message.svg';
import { Avatar } from 'components/chat/atoms/avatar';
import Skeleton from 'components/skeleton';
import type { Chat } from 'store/redux/chatSlice';

function MessengerWidget() {
  const rootNavigation = useNavigation<any>();
  
  const chatsState = useSelector((state: RootState) => state.chat.chats);
  const chatsList = useSelector((state: RootState) => state.chat.chatsList);
  const isLoadingChats = useSelector((state: RootState) => state.chat.isLoadingChats);
  
  const unreadChats = useMemo(() => {
    return chatsList
      .map(chatId => chatsState[chatId])
      .filter(chat => chat && chat.unreadCount > 0)
      .sort((a, b) => (b.lastMessageTime || 0) - (a.lastMessageTime || 0))
      .slice(0, 15);
  }, [chatsState, chatsList]);

  const handleChatPress = (chat: Chat) => {
    const isGroup = chat.isGroup;
    rootNavigation.navigate('ChatsStack', {
      screen: 'Messages',
      params: isGroup
        ? {
          groupId: chat.id,
          chatId: chat.id,
          groupName: chat.name,
          groupAvatar: chat.avatar,
        }
        : {
          chatId: chat.id,
          userData: {
            id: chat.id,
            name: chat.name,
            avatar: chat.avatar,
          },
        },
    });
  };

  return (
    <View className="w-full h-[175px] pb-2">
      <View className="bg-dm-primary w-full h-full border border-gray-2 rounded-2xl overflow-hidden relative flex-col">
        <View className="flex-row items-center pt-4 pl-7">
          <MessageIcon color="#4E455A" />
          <Text className="ml-2 font-inter text-xs font-normal text-gray-5 ">
            MESSENGER
          </Text>
        </View>
        <View className="flex-1 min-h-0">
          {isLoadingChats ? (
            <View className="flex-1 pt-2 px-3" style={{ gap: 12 }}>
              {[1, 2, 3].map((i) => (
                <View key={i} className="flex-row items-center">
                  <Skeleton width={20} height={20} borderRadius={10} />
                  <View className="flex-1 ml-2.5" style={{ gap: 4 }}>
                    <Skeleton width={80} height={11} borderRadius={8} />
                    <Skeleton width={120} height={10} borderRadius={8} />
                  </View>
                </View>
              ))}
            </View>
          ) : unreadChats.length === 0 ? (
            <View className="flex-1 justify-center items-center">
              <Text className="font-inter text-xs font-light text-gray-5">
                No unread messages
              </Text>
            </View>
          ) : (
            <View className="flex-1 relative mt-2.5">
              <ScrollView
                className="flex-1 pb-6"
                showsVerticalScrollIndicator={false}
                onScroll={(e) => {
                  e.stopPropagation();
                }}
                nestedScrollEnabled
              >
                {unreadChats.map((chat) => (
                  <TouchableOpacity
                    key={chat.id}
                    className="flex-row items-center py-2 px-3"
                    activeOpacity={0.7}
                    onPress={() => handleChatPress(chat)}
                  >
                    <Avatar
                      uri={chat.avatar}
                      size={20}
                      name={!chat.isGroup ? chat.name : undefined}
                    />
                    <View className="flex-1 ml-2.5 min-w-0">
                      <Text className="text-[13px] text-[#FFFFFF99]" numberOfLines={1}>
                        {chat.name}
                      </Text>
                      <Text className="text-[11px] text-white mt-[1px]" numberOfLines={1}>
                        {chat.lastMessage || 'No messages yet'}
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              <LinearGradient
                colors={['transparent', 'rgba(255,255,255,0.1)']}
                style={styles.bottomBlur}
                pointerEvents="none"
              />
            </View>
          )}
        </View>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  bottomBlur: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 30,
    pointerEvents: 'none',
  },
});

export default MessengerWidget;
