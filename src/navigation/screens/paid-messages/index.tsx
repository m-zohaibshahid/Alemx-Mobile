import React, { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import {
  View,
  StatusBar,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { RootStackScreenProps } from 'types/navigation';
import type { Message as ReduxMessage } from 'store/redux/chatSlice';
import { useChat } from 'hooks/useChat';
import { useChatSync } from 'hooks/useChatSync';
import { useSimpleChat } from 'hooks/useSimpleChat';
import useUser from 'store/user';
import { COLORS } from 'lib/colors';
import { MessagesHeader } from 'components/chat/organisms/messages-header';
import { MessageInputBar } from 'components/chat/organisms/message-input-bar';
import { MessagesList } from 'components/chat/organisms/messages-list';
import { MessagesSkeleton } from 'components/chat/organisms/messages-skeleton';
import { MessageRowWrapper } from 'components/chat/atoms/message-row-wrapper';
import { MessageBubble } from 'components/chat/molecules/message-bubble';
import { DateSeparator } from 'components/chat/molecules/date-separator';
import { ForwardedMessage } from 'components/chat/molecules/forwarded-message';
import { MoreMenuModal } from 'components/chat/molecules/more-menu-modal';
import { PaidMessageContent } from 'components/modals/paid-message';
import BackgroundImage from 'assets/images/chat-paid-bg.png';
import { navigationRef } from 'lib/utils/navigation';
import { SafeAreaView } from 'react-native-safe-area-context';

function getDateSeparatorLabel(timestamp: number): string {
  const d = new Date(timestamp);
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const msgDayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const oneDayMs = 24 * 60 * 60 * 1000;
  if (msgDayStart === todayStart) return 'Today';
  if (msgDayStart === todayStart - oneDayMs) return 'Yesterday';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

type ListItem = ReduxMessage | { type: 'date'; dateSeparator: string; id: string };

function PaidMessagesScreen({ route, navigation }: RootStackScreenProps<'PaidMessages'>) {
  const params = route.params || {};
  const userId = params.userId;
  const routeChatId = params.chatId;
  const userData = params.userData;
  const messagePrice = params.messagePrice ?? 0;
  const replyPrice = params.replyPrice ?? 0;
  const messagesLeft = params.messagesLeft ?? 44;
  const repliesLeft = params.repliesLeft ?? 2;

  const { isSynced } = useChatSync();
  const {
    getChatMessages,
    getChat,
    addMessage,
    setSelectedChat,
    setLoadingMessages,
    isLoadingMessages,
    updateChat,
    subscribeToWebSocket,
    clearTypingStatus,
    typingStatus,
    sendTypingIndicator,
    messages: reduxMessagesState,
    messagesOrder: reduxMessagesOrder,
  } = useChat();
  const simpleChat = useSimpleChat();
  const user = useUser(state => state.user);
  const currentUserInfo = useMemo(
    () =>
      user
        ? {
          username: user.nickname || user.username || user.name || 'User',
          avatar: user.avatar || user.profile_image || user.profile_photo,
        }
        : undefined,
    [user?.username, user?.name, user?.avatar]
  );
  const currentUserId = user?.user_id || user?.id || null;

  const [localChatId, setLocalChatId] = useState<string>(() => routeChatId || '');
  const chatId = localChatId;
  const [message, setMessage] = useState('');
  const [isEmojiPickerVisible, setIsEmojiPickerVisible] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [moreMenuVisible, setMoreMenuVisible] = useState(false);
  const [moreMenuPosition, setMoreMenuPosition] = useState<{ x: number; y: number } | null>(null);
  const [paidModalAcknowledged, setPaidModalAcknowledged] = useState(false);
  const [keyboardVisible, setKeyboardVisible] = useState(false);



  const moreButtonRef = useRef<View>(null);
  const listRef = useRef<any>(null);
  const hasScrolledToBottomRef = useRef<Record<string, boolean>>({});
  const initialScrollDoneRef = useRef<Record<string, boolean>>({});

  useFocusEffect(
    useCallback(() => {
      if (chatId) {
        setSelectedChat(chatId);
        setLoadingMessages(true);
        subscribeToWebSocket(chatId);
      }
      return () => {
        clearTypingStatus(chatId);
      };
    }, [chatId, setSelectedChat, setLoadingMessages, subscribeToWebSocket, clearTypingStatus])
  );

  useEffect(() => {
    if (!chatId) return;
    const t = setTimeout(() => setLoadingMessages(false), 400);
    return () => clearTimeout(t);
  }, [chatId, setLoadingMessages]);

  const chatData = useMemo(() => {
    const chat = getChat(chatId);
    return {
      name: chat?.name || userData?.name || 'Paid Chat',
      avatar: chat?.avatar ?? userData?.avatar ?? '',
    };
  }, [chatId, getChat, userData?.name, userData?.avatar]);

  const messages = useMemo(() => {
    const order = reduxMessagesOrder[chatId] || [];
    const chatMessages = reduxMessagesState[chatId] || {};
    const reduxMessages = order.map((messageId) => chatMessages[messageId]).filter(Boolean);
    const sorted = [...reduxMessages].sort((a, b) => a.timestamp - b.timestamp);
    const formatted: ListItem[] = [];
    let lastDate: string | null = null;
    sorted.forEach((msg) => {
      const dateStr = getDateSeparatorLabel(msg.timestamp);
      if (dateStr !== lastDate) {
        formatted.push({ type: 'date', dateSeparator: dateStr, id: `date-${dateStr}-${msg.timestamp}` });
        lastDate = dateStr;
      }
      formatted.push(msg);
    });
    return formatted;
  }, [chatId, reduxMessagesState, reduxMessagesOrder]);

  const handleBack = useCallback(() => {
    navigationRef.navigate('BottomTabs', {
      screen: 'ChatsStack',
      params: { screen: 'Chats' },
    });
  }, [navigation]);

  const handleMoreMenuPress = useCallback(() => {
    if (moreButtonRef.current) {
      (moreButtonRef.current as any).measureInWindow((x: number, y: number, _w: number, h: number) => {
        setMoreMenuPosition({ x: x + 8, y: y + h + 8 });
        setMoreMenuVisible(true);
      });
    }
  }, []);

  const handleMoreMenuClose = useCallback(() => {
    setMoreMenuVisible(false);
    setMoreMenuPosition(null);
  }, []);

  const handleMoreMenuSelect = useCallback(
    (action: string) => {
      handleMoreMenuClose();
      if (action === 'request-reply') {
        // TODO: navigate to request-reply flow or show bottom sheet
      }
      // Other actions (search, mute, etc.) can be handled similarly if needed
    },
    [handleMoreMenuClose]
  );

  const handleSend = useCallback(
    async (messageText: string) => {
      if (!messageText.trim() || isSending || !chatId) return;
      setIsSending(true);
      try {
        await simpleChat.sendMessageViaWebSocket(chatId, messageText, 'TEXT', undefined, undefined);
        const order = reduxMessagesOrder[chatId] || [];
        const chatMessages = reduxMessagesState[chatId] || {};
        const reduxMessages = order.map((id) => chatMessages[id]).filter(Boolean);
        const maxTs = reduxMessages.length > 0 ? Math.max(...reduxMessages.map((m) => m.timestamp)) : 0;
        const tempId = `temp-${Date.now()}`;
        const now = new Date().toISOString();
        const ts = Math.max(maxTs + 100, Date.now() + 100);
        const pending = {
          id: tempId,
          chatId,
          senderId: currentUserId || '',
          senderName: currentUserInfo?.username || 'You',
          senderAvatar: currentUserInfo?.avatar,
          content: messageText,
          timestamp: ts,
          isSent: true,
          status: 'PENDING',
          isRead: false,
          isDeleted: false,
          type: 'text',
          createdAt: now,
        } as ReduxMessage;
        addMessage(pending);
        const chat = getChat(chatId);
        if (chat) {
          updateChat(chatId, {
            lastMessage: messageText,
            lastMessageId: tempId,
            lastMessageTime: ts,
            lastMessageSenderId: currentUserId || '',
            lastMessageStatus: 'PENDING',
            updatedAt: ts,
          });
        }
        setMessage('');
        setIsEmojiPickerVisible(false);
        sendTypingIndicator(chatId, false, currentUserInfo);
        setTimeout(() => listRef.current?.scrollToEnd?.({ animated: true }), 100);
      } catch (e) {
        console.error('PaidMessages send error', e);
      } finally {
        setIsSending(false);
      }
    },
    [
      isSending,
      chatId,
      paidModalAcknowledged,
      simpleChat,
      reduxMessagesOrder,
      reduxMessagesState,
      currentUserId,
      currentUserInfo,
      addMessage,
      getChat,
      updateChat,
      sendTypingIndicator,
    ]
  );

  useEffect(() => {
    const showSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      () => setKeyboardVisible(true)
    );
    const hideSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => setKeyboardVisible(false)
    );
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);


  const placeholder = messagesLeft != null ? `${messagesLeft} messages left...` : '44 messages left...';
  const statusBarLeft = 'Paid options:';
  const statusBarCenter = `Messages - ${messagesLeft}`;
  const statusBarRight = `Replies - ${repliesLeft}`;

  return (
    <SafeAreaView
      className="flex-1"
      style={{ backgroundColor: COLORS.bottomSheetBg }}
      edges={['top', 'bottom']}
    >
      <StatusBar
        barStyle='light-content'
        backgroundColor={COLORS.bottomSheetBg}
      />
      <View className="flex-1" style={{ backgroundColor: '#0b0d13' }}>
        <ImageBackground
          source={BackgroundImage}
          style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
          className="flex-1"
        />
        <KeyboardAvoidingView behavior="padding" className="flex-1">
          <View className="flex-1" style={{ backgroundColor: 'transparent', minHeight: 0 }}>
            <MessagesHeader
              name={chatData.name}
              avatar={chatData.avatar || ''}
              onBack={handleBack}
              onAvatarPress={() => {
                if (userId) {
                  navigation.navigate('ChatProfileDetail', {
                    userId,
                    chatId,
                    userData: userData || { id: userId, name: chatData.name, avatar: chatData.avatar },
                  });
                }
              }}
              onMenuPress={handleMoreMenuPress}
              moreButtonRef={moreButtonRef}
              isGroupChat={false}
              subtitle="Paid chat"
              statusBar={{ left: statusBarLeft, center: statusBarCenter, right: statusBarRight }}
            />

            <View className="flex-1" style={{ backgroundColor: 'transparent', minHeight: 0 }}>
              {isLoadingMessages ? (
                <MessagesSkeleton count={5} />
              ) : messages.length == 0 ? (
                <View className="flex-1 justify-center items-center px-6">
                  <PaidMessageContent
                    messagePrice={messagePrice}
                    replyPrice={replyPrice}
                    username={chatData.name}
                    userBalance={0}
                  />
                </View>
              ) : (
                <MessagesList
                  ref={listRef}
                  data={messages}
                  keyExtractor={(item) => ('type' in item && item.type === 'date' ? item.id : (item as ReduxMessage).id)}
                  {...(Platform.OS === 'android' && { drawDistance: 600 })}
                  viewabilityConfig={{ itemVisiblePercentThreshold: 50 }}
                  isTyping={typingStatus[chatId]?.isTyping}
                  typingUserAvatar={typingStatus[chatId]?.userAvatar}
                  typingUserName={typingStatus[chatId]?.userName}
                  isGroupChat={false}
                  onContentSizeChange={() => {
                    if (messages.length > 0 && listRef.current && !initialScrollDoneRef.current[chatId]) {
                      setTimeout(() => {
                        try {
                          listRef.current?.scrollToEnd({ animated: false });
                          hasScrolledToBottomRef.current[chatId] = true;
                          initialScrollDoneRef.current[chatId] = true;
                        } catch (_) { }
                      }, 50);
                    }
                  }}
                  onLayout={() => {
                    if (
                      messages.length > 0 &&
                      !initialScrollDoneRef.current[chatId] &&
                      listRef.current
                    ) {
                      requestAnimationFrame(() => {
                        try {
                          listRef.current?.scrollToEnd({ animated: false });
                          hasScrolledToBottomRef.current[chatId] = true;
                          initialScrollDoneRef.current[chatId] = true;
                        } catch (_) { }
                      });
                    }
                  }}
                  renderItem={({ item }) => {
                    if ('type' in item && item.type === 'date') {
                      return <DateSeparator date={item.dateSeparator} />;
                    }
                    const msg = item as ReduxMessage;
                    if (msg.isDeleted) {
                      const timeStr = new Date(msg.timestamp).toLocaleTimeString('en-US', {
                        hour: 'numeric',
                        minute: '2-digit',
                        hour12: true,
                      });
                      return (
                        <MessageRowWrapper>
                          <MessageBubble
                            text=""
                            timestamp={timeStr}
                            isSent={msg.isSent || false}
                            isRead={msg.isRead}
                            status={msg.status}
                            isEdited={false}
                            isDeleted
                          />
                        </MessageRowWrapper>
                      );
                    }
                    if (msg.type === 'forwarded') {
                      return (
                        <MessageRowWrapper>
                          <ForwardedMessage
                            senderName={msg.senderName}
                            senderAvatar={msg.senderAvatar}
                            content={msg.content}
                            timestamp={new Date(msg.timestamp).toLocaleTimeString('en-US', {
                              hour: 'numeric',
                              minute: '2-digit',
                              hour12: true,
                            })}
                            isRead={msg.isRead}
                          />
                        </MessageRowWrapper>
                      );
                    }
                    const timeStr = new Date(msg.timestamp).toLocaleTimeString('en-US', {
                      hour: 'numeric',
                      minute: '2-digit',
                      hour12: true,
                    });
                    const text = msg.content || (msg.fileName ? `📎 ${msg.fileName}` : '');
                    return (
                      <MessageRowWrapper>
                        <MessageBubble
                          text={text}
                          timestamp={timeStr}
                          isSent={msg.isSent || false}
                          isRead={msg.isRead}
                          status={msg.status}
                          isEdited={msg.isEdited}
                          isDeleted={false}
                        />
                      </MessageRowWrapper>
                    );
                  }}
                />
              )}
            </View>

            <View style={{ paddingBottom: keyboardVisible ? Platform.OS === 'ios' ? 60 : 20 : 0 }}>
              <MessageInputBar
                onSend={handleSend}
                message={message}
                setMessage={setMessage}
                isEmojiPickerVisible={isEmojiPickerVisible}
                setIsEmojiPickerVisible={setIsEmojiPickerVisible}
                onTypingChange={(isTyping) => sendTypingIndicator(chatId, isTyping, currentUserInfo)}
                chatId={chatId}
                placeholder={placeholder}
                messagesLoaded={!isLoadingMessages}
                canSendVoice
                canSendVideoMessage
              />
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>

      <MoreMenuModal
        visible={moreMenuVisible}
        onClose={handleMoreMenuClose}
        onSelect={handleMoreMenuSelect}
        position={moreMenuPosition}
        isGroupChat={false}
        isPaidChat
        requestReplyPrice={replyPrice > 0 ? Math.round(replyPrice) : 20}
      />
    </SafeAreaView>
  );
}

export default PaidMessagesScreen;
