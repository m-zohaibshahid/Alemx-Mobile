import { useState } from 'react';
import { Text, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { RootStackScreenProps } from 'types/navigation';
import ComingSoonModal from 'components/chat/ComingSoonModal';
import { useChat } from 'hooks/useChat';

interface Props {
  userId: string;
  messageBtnText: string;
  displayName?: string;
  avatar?: string;
  isPeriorityMessage?: boolean;
}

function PublicProfileChatButton({ userId, messageBtnText, displayName, avatar, isPeriorityMessage }: Props) {
  const navigation = useNavigation<any>();
  const { chats } = useChat();
  const [showComingSoonModal, setShowComingSoonModal] = useState(false);
  const [modalMessage, setModalMessage] = useState('');

  const userData = (displayName || avatar) ? {
    id: userId,
    name: displayName || 'User',
    avatar,
  } : undefined;

  function handlePress() {
    // Navigate directly to Messages screen for all message types
    // The modal will be shown in the Messages screen for paid messages
    if (
      messageBtnText === 'Message' ||
      messageBtnText === 'Priority Message' ||
      messageBtnText === 'Paid Message'
    ) {
      const existingChat = Object.values(chats).find(
        (chat) =>
          !chat.isGroup &&
          chat.otherUserId === userId
      );

      const baseParams = {
        userId,
        timestamp: Date.now(),
        messageBtnText: messageBtnText,
        ...(userData && { userData }),
      };

      if (existingChat) {
        navigation.navigate('Messages', {
          ...baseParams,
          chatId: existingChat.id,
          presenceStatus: existingChat.otherUserPresenceStatus,
          lastSeen: existingChat.otherUserLastSeen,
        });
      } else {
        // No existing chat found, navigate with userId and timestamp
        // Messages screen will handle creating the chat
        navigation.navigate('Messages', baseParams);
      }
    } else {
      console.log('🔘 Unknown message type - showing coming soon modal');
      setModalMessage('This feature is coming soon!');
      setShowComingSoonModal(true);
    }
  }

  return (
    <>
      <TouchableOpacity
        onPress={handlePress}
        className={`rounded-xl flex-row justify-center items-center h-12 border bg-red-11 ${isPeriorityMessage ? 'px-6 py-1' : 'px-10 py-[14px]'}`}>
        <Text className='font-inter text-sm font-semibold text-lm-primary'>
          {isPeriorityMessage ? 'Priority Message' : 'Message'}
        </Text>
      </TouchableOpacity>

      {/* Coming Soon Modal */}
      <ComingSoonModal
        visible={showComingSoonModal}
        onClose={() => setShowComingSoonModal(false)}
        message={modalMessage}
      />
    </>
  );
}

export default PublicProfileChatButton;
