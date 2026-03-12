import React, { memo, useCallback } from 'react';
import { View, Text, TextInput } from 'react-native';
import IconButton from 'components/icon-button';
import TextMessage from 'components/text-message';
import MessageIcon from 'assets/svgs/comment-icon.svg';
import MessageSendIcon from 'assets/svgs/comment-send-icon.svg';
import UserIcon from 'assets/svgs/User.svg';
import type { User } from 'types/base/User';

interface StoryBottomBarProps {
  release: boolean;
  user: User | null;
  ownerUser: User | null;
  textComment: string;
  hasText: boolean;
  storyPrivacy: any;
  commentRef: React.RefObject<TextInput>;
  onTextChange: (value: string) => void;
  onSendMessage: () => void;
  onEmojiPress: () => void;
  onPrivacyPress: () => void;
  onStatusNavigation: () => void;
  capitalizeFirstLetter: (str: string) => string;
  hidePrivacyButton?: boolean;
}

const StoryBottomBar = memo<StoryBottomBarProps>(({
  release,
  user,
  ownerUser,
  textComment,
  hasText,
  storyPrivacy,
  commentRef,
  onTextChange,
  onSendMessage,
  onEmojiPress,
  onPrivacyPress,
  onStatusNavigation,
  capitalizeFirstLetter,
  hidePrivacyButton = false
}) => {
  const handleSendMessage = useCallback(() => {
    onSendMessage();
  }, [onSendMessage]);

  const handlePrivacyPress = useCallback(() => {
    onPrivacyPress();
  }, [onPrivacyPress]);

  const handleStatusNavigation = useCallback(() => {
    console.log('🔘 [STORY_BOTTOM_BAR] Pressing specific statistic button');
    onStatusNavigation();
  }, [onStatusNavigation]);


  if (!release) return null;

  return (
    <View 
      className="absolute left-0 right-0 bottom-0 flex-row items-center bg-[#0E0E13] px-3 py-2"
      style={{ zIndex: 2000, elevation: 2000 }}
      pointerEvents="box-none"
    >
      {user?.user_id !== ownerUser?.id && (
        <>
          <TextMessage
            textComment={textComment}
            handleChangeText={onTextChange}
            commentRef={commentRef}
            onEmojiPress={onEmojiPress}
            containerClassName="mb-0"
          />
          <IconButton 
            onPress={(e) => {
              e?.stopPropagation?.();
              handleSendMessage();
            }} 
            className={`w-[38px] ml-3 h-[38px] rounded-full ${hasText ? 'bg-[#B52A41]' : 'bg-[#181A2A]'}  justify-center items-center `}
            style={{ zIndex: 2001, elevation: 2001 }}
          >
            {hasText ? <MessageSendIcon /> : <MessageIcon />}
          </IconButton>
        </>
      )}

      {user?.user_id === ownerUser?.id && (
        <View className="flex-row-reverse w-full justify-between items-center px-4" pointerEvents="box-none">
          <IconButton
            onPress={(e) => {
              e?.stopPropagation?.();
              handleStatusNavigation();
            }}
            className="bg-black flex-1 mx-2 rounded-lg justify-center items-center h-11"
            style={{ zIndex: 2001, elevation: 2001 }}
          >
            <Text className="text-white text-[15px] font-normal">Statistic</Text>
          </IconButton>

          {!hidePrivacyButton && (
            <IconButton 
              onPress={(e) => {
                e?.stopPropagation?.();
                handlePrivacyPress();
              }} 
              className="flex-1 mx-2 rounded-lg flex-row justify-center items-center h-11"
              style={{ zIndex: 2001, elevation: 2001 }}
            >
              <UserIcon width={18} height={18} />
              <Text className="text-white text-[15px] font-normal ml-2">
                {storyPrivacy ? capitalizeFirstLetter(storyPrivacy) : 'Everyone'}
              </Text>
            </IconButton>
          )}
        </View>
      )}
    </View>
  );
}, (prevProps, nextProps) => {
  return (
    prevProps.release === nextProps.release &&
    prevProps.user?.user_id === nextProps.user?.user_id &&
    prevProps.ownerUser?.id === nextProps.ownerUser?.id &&
    prevProps.textComment === nextProps.textComment &&
    prevProps.hasText === nextProps.hasText &&
    prevProps.storyPrivacy === nextProps.storyPrivacy &&
    prevProps.onStatusNavigation === nextProps.onStatusNavigation 
  );
});

StoryBottomBar.displayName = 'StoryBottomBar';

export default StoryBottomBar;

