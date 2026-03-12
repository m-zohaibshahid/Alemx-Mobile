import { Text, TextInput, TouchableOpacity, View, KeyboardAvoidingView, Platform } from 'react-native';
import SearchIcon from 'assets/svgs/search.svg';

interface SearchReelsProps {
  value: string;
  handleChange: (value: string) => void;
  placeholder?: string;
  onClear?: () => void;
}

function SearchReels({ value, handleChange, placeholder, onClear }: SearchReelsProps) {
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 24}
    >
      <View className='flex-row items-center'>
        <View
          className={`bg-[#FFFFFF0D] h-[44px] flex-row items-center flex-1 px-4 rounded-xl border border-[#FFFFFF1A]`}>
          <SearchIcon color='rgba(255, 255, 255, 0.4)' width={18} height={18} />
          <TextInput
            value={value}
            onChangeText={handleChange}
            placeholder={
              placeholder ? placeholder : 'Search Location...'
            }
            className='text-white ml-3 h-full flex-1 font-int-regular text-[15px]'
            placeholderTextColor='rgba(255, 255, 255, 0.4)'
            selectionColor='#C11B17'
          />
        </View>
        {value && (
          <TouchableOpacity className='ml-4' onPress={() => onClear ? onClear() : handleChange('')}>
            <Text className='text-white font-int-regular text-[15px]'>
              Cancel
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

export default SearchReels;
