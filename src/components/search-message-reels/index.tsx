import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import SearchIcon from 'assets/svgs/search.svg';
import SendMessageReelsIcon from 'assets/svgs/send-message-reels.svg';
import IconButton from 'components/icon-button';

interface SearchMessageReelsProps {
  value: string;
  handleChange: (value: string) => void;
  handleSendMessage: () => void;
}

function SearchMessageReels({
  value,
  handleChange,
  handleSendMessage
}: SearchMessageReelsProps) {
  return (
    <View className='flex-row items-center'>
      <View
        className={`border ${
          value ? 'border-blue-15' : 'border-gray-2'
        } bg-blue-14 h-[38px] flex-row items-center flex-1 px-3 rounded-[28px]`}>
        <TextInput
          value={value}
          onChangeText={handleChange}
          placeholder='Write a message...'
          className='text-lm-primary ml-2 h-full flex-1'
          placeholderTextColor='rgba(255, 255, 255, 0.6)'
        />
      </View>
      {value && (
        <IconButton
          className='w-[38px] h-[38px] bg-red-8 rounded-full ml-2'
          onPress={handleSendMessage}>
          <SendMessageReelsIcon />
        </IconButton>
      )}
    </View>
  );
}

export default SearchMessageReels;
