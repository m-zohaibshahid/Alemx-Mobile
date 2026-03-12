import { useState } from 'react';
import { Text, TouchableOpacity } from 'react-native';
import useUser from 'store/user';
import { useNavigation } from '@react-navigation/native';

interface CommentTagText {
  customHandle: () => void;
  caption: string;
  mentioned_users?: Record<
    string,
    {
      profile_id: string;
      nickname: string;
    }
  >;
}

function ReelsTagText({
  caption,
  mentioned_users,
  customHandle
}: CommentTagText) {
  const [isExpanded, setIsExpanded] = useState(false);
  const quantity = 30;
  const ownerUser = useUser(state => state.user);
  const navigation = useNavigation();

  const truncatedText =
    caption?.length > quantity
      ? caption.substring(0, quantity) + '...'
      : caption;

  const renderTextWithMentions = (
    text: string,
    mentions?: Record<string, { profile_id: string; nickname: string }>
  ) => {
    const parts = text.split(/(@\w+|#[A-Za-z0-9_]+)/g);

    return (
      <Text className='font-inter text-[14px] font-normal leading-[20.3px] text-lm-primary whitespace-normal mt-3'>
        {parts.map((part, index) => {
          if (!part) return null;
          if (part.startsWith('@') && mentions?.[part]) {
            const mention = mentions[part];
            return (
              <Text
                key={index}
                className='text-red-7'
                onPress={() => {
                  handleRedirectToProfileUser(mention.profile_id);
                  customHandle();
                }}>
                {part}
              </Text>
            );
          }
          if (part.startsWith('#')) {
            return (
              <Text
                key={index}
                style={{ color: '#EF4444', fontWeight: '700' }}>
                {part}
              </Text>
            );
          }
          return <Text key={index}>{part}</Text>;
        })}
      </Text>
    );
  };

  function handleRedirectToProfileUser(user_id: string) {
    if (ownerUser?.user_id === user_id) {
      navigation.navigate('MyProfile', {
        screen: 'Profile',
        params: { sentContactEmail: false }
      });
    } else {
      navigation.navigate('PublicProfile', {
        screen: 'Profile',
        params: {
          id: user_id
        }
      });
    }
  }

  return (
    <TouchableOpacity
      onPress={() => {
        setIsExpanded(!isExpanded);
        customHandle();
      }}
      disabled={!caption || caption.length <= quantity}
      className='mt-[10px] max-w-[80%]'>
      <Text className='items-center font-inter text-[14px] font-normal leading-[20.3px] text-txt-dm-primary'>
        {isExpanded || !caption || caption.length <= quantity
          ? renderTextWithMentions(caption ?? '', mentioned_users)
          : renderTextWithMentions(truncatedText, mentioned_users)}
        {caption && caption.length > quantity && (
          <Text className='items-center font-inter text-[14px] font-normal leading-[20.3px] text-red-7 whitespace-nowrap'>
            {isExpanded ? ' Hide' : ' More'}
          </Text>
        )}
      </Text>
    </TouchableOpacity>
  );
}

export default ReelsTagText;
