import { Text, TouchableOpacity } from 'react-native';
import { ReplyCommentItemData } from 'components/comments';

interface ReplyCommentTagTextData {
  item: ReplyCommentItemData;
  handleRedirectToProfileUser: (value: string) => void;
  isReels?: boolean;
}

function ReplyCommentTagText({
  item,
  handleRedirectToProfileUser,
  isReels = false
}: ReplyCommentTagTextData) {
  const renderTextWithMentions = (
    text: string,
    mentions?: Record<
      string,
      {
        profile_id: string;
        nickname: string;
      }
    >
  ) => {
    if (!mentions) return <Text className='font-sans text-[14px] font-normal text-gray-400'>{text}</Text>;

    const parts = text.split(/(\@\w+)/g);

    return (
      <Text
        className={`font-inter text-[14px] font-normal leading-[20.3px] ${isReels ? 'text-lm-primary' : 'text-white'
          } whitespace-normal max-w-[350px]`}>
        {parts.map((part, index) => {
          if (part.startsWith('@') && mentions[part]) {
            const mention = mentions[part];
            return (
              <TouchableOpacity
                key={index}
                onPress={() => handleRedirectToProfileUser(mention.profile_id)}
                className='mt-[-2.5px]'>
                <Text className={`${isReels ? 'text-red-9' : 'text-blue-4'}`}>
                  {part}
                </Text>
              </TouchableOpacity>
            );
          }
          return <Text key={index}>{part}</Text>;
        })}
      </Text>
    );
  };

  return renderTextWithMentions(item.reply_text, item.mentions);
}

export default ReplyCommentTagText;
