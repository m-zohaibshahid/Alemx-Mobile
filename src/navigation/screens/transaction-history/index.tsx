import { SafeAreaView } from 'react-native-safe-area-context';
import ScreenHeader from 'components/screen-header';
import {
  FlatList,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import SearchBar from 'components/ui/search-bar';
import { useCallback, useState } from 'react';
import IconButton from 'components/icon-button';
import FilterIcon from 'assets/svgs/filter-type-2.svg';
import UserAvatar from 'components/avatar/user';

function TransactionHistoryScreen() {
  const [searchText, setSearchText] = useState('');

  const handleSearchValueChange = useCallback((newValue: string) => {
    setSearchText(newValue);
  }, []);

  const data = [
    {
      id: '1',
      attentionType: 'Message',
      cost: 5,
      profile: {
        user_profile:
          'https://s3-alpha-sig.figma.com/img/21a8/1a5d/81e415238a036e2f11f72764f1758688?Expires=1743984000&Key-Pair-Id=APKAQ4GOSFWCW27IBOMQ&Signature=dMe~8qIEoj~KOpxsY4qSW0tR9Prg4cpQl~4rfKZw4AW8uu1PS8fhGhKH7nh6TEZVDpoClPu5~lGMWBEM8whZ0uLY9Img98jxSfnTaGBBwZQmWNfuBkOxhH45SA-ny4W-YiYuAj1~1S6N-5fAsTms9FT~pwjgVSuLAqde4rkmzw6GGlsASf14-pM0E1wTEBCe8BoAd5hskjTflBFYbHQgbNTIPpLaiRkZwJAwZor0tCCd06-asC41UumF0zoCNDoKxLNfGuNQnGO~HDMo0BTjfc-qzLsKMW2HNQxC2E5-Da5Lu3L31s21yy1oEE0EacxGaY13FaCawoAbzKOAxtBW9w__',
        username: 'Annette Black'
      }
    }
  ];

  return (
    <SafeAreaView className='flex-1' edges={['bottom']}>
      <ScreenHeader title='Transaction history' />
      <View className='flex-1 overflow-hidden pb-[100px]'>
        <View className='flex-row items-center mt-2 mx-4'>
          <SearchBar
            value={searchText}
            handleValueChange={handleSearchValueChange}
            className='flex-1'
          />
          <IconButton className='ml-3 w-[40px] h-[40px]'>
            <FilterIcon />
          </IconButton>
        </View>
        <View className='mx-4'>
          <View className='flex-row items-center mb-[10px] mt-6 px-4'>
            <Text className='font-inter font-normal text-xs text-gray-12 flex-1'>
              Author
            </Text>
            <Text className='font-inter font-normal text-xs text-gray-12 w-1/3'>
              Attention Type
            </Text>
            <Text className='font-inter font-normal text-xs text-gray-12'>
              Cost
            </Text>
          </View>
          <FlatList
            data={data}
            renderItem={({ item }) => (
              <View className='flex-row border-t border-gray-2 p-4'>
                <View className='flex-1 flex-row items-center'>
                  <UserAvatar
                    category={'GRAY'}
                    className='w-8 h-8'
                    source={{ uri: item?.profile.user_profile }}
                  />
                  <Text className='font-inter font-light text-sm text-lm-primary ml-2'>
                    {item?.profile?.username}
                  </Text>
                </View>
                <Text className='w-1/3 font-inter font-light text-sm text-lm-primary'>
                  {item.attentionType}
                </Text>
                <Text className='font-inter font-light text-sm text-lm-primary'>
                  ${item.cost}
                </Text>
              </View>
            )}
            keyExtractor={item => item.id.toString()}
          />
        </View>
      </View>
      <TouchableOpacity className='border border-red-1 rounded-lg justify-center items-center h-[49px] mx-4 mt-2'>
        <Text className='font-inter text-sm font-semibold text-lm-primary'>
          DOWNLOAD REPORT
        </Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

export default TransactionHistoryScreen;
