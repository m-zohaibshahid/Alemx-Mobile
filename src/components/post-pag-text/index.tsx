import { useState, memo, useMemo } from 'react';
import { Text, TouchableOpacity } from 'react-native';
import { IS_ANDROID } from 'lib/constants/platform';
import type { PostData } from 'types/services/posts';

interface CommentTagText {
  item: PostData;
  handleRedirectToProfileUser: (value: string) => void;
}

function PostTagText({ item, handleRedirectToProfileUser }: CommentTagText) {
  const [isExpanded, setIsExpanded] = useState(false);
  const quantity = 110;

  // ✅ Memoize truncated text calculation
  const truncatedText = useMemo(() =>
    item?.caption?.length > quantity
      ? item?.caption.substring(0, quantity) + '...'
      : item?.caption,
    [item?.caption, quantity]
  );

  // ✅ Memoize the mention and hashtag parsing (expensive regex split)
  const renderTextWithMentionsAndHashtags = useMemo(() => {
    const text = isExpanded || item.caption.length <= quantity
      ? item.caption
      : truncatedText;

    // ✅ Split by both mentions (@username) and hashtags (#hashtag)
    // Pattern matches: @word or #word (with word being alphanumeric, underscore, and spaces for hashtags)
    const parts = text.split(/(\@\w+|#[\w\s]+)/g).filter(part => part !== '');

    return (
      <Text className='font-inter text-[14px] font-normal text-txt-dm-primary leading-[20.3px]'>
        {parts.map((part, index) => {
          // ✅ Handle mentions (@username) - only if mentioned_users exists and contains the mention
          if (part.startsWith('@') && item.mentioned_users && item.mentioned_users[part]) {
            const mention = item.mentioned_users[part];
            return (
              <Text
                key={`mention-${index}-${part}`}
                onPress={() => handleRedirectToProfileUser(mention.profile_id)}
                className='text-blue-4'
                suppressHighlighting={false}>
                {part}
              </Text>
            );
          }
          // ✅ Handle hashtags (#hashtag) - render in red (always, regardless of mentioned_users)
          if (part.startsWith('#')) {
            return (
              <Text
                key={`hashtag-${index}-${part}`}
                style={{ color: '#EF4444', fontWeight: '500' }}>
                {part}
              </Text>
            );
          }
          // ✅ Regular text
          return <Text key={`text-${index}-${part}`}>{part}</Text>;
        })}
      </Text>
    );
  }, [item.caption, item.mentioned_users, isExpanded, truncatedText, handleRedirectToProfileUser]);

  // ✅ Only render if there's a caption
  if (!item.caption || item.caption.trim().length === 0) {
    return null;
  }

  return (
    <TouchableOpacity
      onPress={() => setIsExpanded(!isExpanded)}
      disabled={item.caption.length <= quantity}
      className={`px-3 ${IS_ANDROID ? 'mb-3 mt-3' : 'mb-5 mt-3'}`}
      activeOpacity={0.7}>
      <Text className='font-inter text-[14px] font-normal text-white leading-[20.3px]'>
        {renderTextWithMentionsAndHashtags}
        {item.caption.length > quantity && (
          <Text className='font-inter text-[14px] font-normal text-red-8 leading-[20.3px]'>
            {isExpanded ? ' Hide Text' : ' Read more'}
          </Text>
        )}
      </Text>
    </TouchableOpacity>
  );
}

// ✅ Memoize component to prevent re-renders when parent updates
export default memo(PostTagText);
