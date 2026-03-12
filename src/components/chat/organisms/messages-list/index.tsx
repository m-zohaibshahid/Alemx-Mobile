import React, { forwardRef } from 'react';
import { View } from 'react-native';
import { FlashList, type FlashListProps, type FlashListRef } from '@shopify/flash-list';
import { TypingIndicator } from 'components/chat/molecules/typing-indicator';

export type MessagesListItem =
  | { type: 'date'; dateSeparator: string; id: string }
  | { type: 'audit'; id: string; text: string; created_at: string; timestamp: number }
  | import('store/redux/chatSlice').Message;

export interface MessagesListProps<T extends MessagesListItem>
  extends Omit<
    FlashListProps<T>,
    'contentContainerStyle' | 'ListFooterComponent'
  > {
  isTyping?: boolean;
  typingUserAvatar?: string;
  typingUserName?: string;
  isGroupChat?: boolean;
}

const listContentStyle = {
  flexGrow: 1,
  paddingVertical: 8,
  justifyContent: 'flex-end' as const,
};

function MessagesListInner<T extends MessagesListItem>(
  {
    isTyping,
    typingUserAvatar,
    typingUserName,
    isGroupChat,
    ...flashListProps
  }: MessagesListProps<T>,
  ref: React.Ref<FlashListRef<T>>
) {
  const footer =
    isTyping ? (
      <View className="px-1.5 py-2 items-start">
        <TypingIndicator
          userAvatar={typingUserAvatar}
          userName={typingUserName}
          isGroupChat={isGroupChat ?? false}
        />
      </View>
    ) : null;

  return (
    <FlashList<T>
      ref={ref}
      {...flashListProps}
      contentContainerStyle={listContentStyle}
      ListFooterComponent={footer}
    />
  );
}

export const MessagesList = forwardRef(MessagesListInner) as <T extends MessagesListItem>(
  props: MessagesListProps<T> & { ref?: React.Ref<FlashListRef<T>> }
) => React.ReactElement;
