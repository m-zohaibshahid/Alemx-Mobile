import { useNavigation } from '@react-navigation/native';
import { Text, TouchableOpacity, View } from 'react-native';

import IconButton from 'components/icon-button';

import { RootStackScreenProps } from 'types/navigation';

import MoreInfoIcon from 'assets/svgs/more-info.svg';

import { CampaingData } from 'services/adv/get-campaings';
import { getFullDate } from 'lib/utils/date';

interface InReviewTabProps {
  item: CampaingData;
  handleOpenSheet: (value: CampaingData) => void;
}

function InReviewTab({ item, handleOpenSheet }: InReviewTabProps) {
  const navigation =
    useNavigation<RootStackScreenProps<'BottomTabs'>['navigation']>();

  return (
    <TouchableOpacity
      className='py-3 px-4 bg-dm-primary border border-gray-2 rounded-lg flex-row items-center justify-between'
      onPress={() => navigation.navigate('PreviewCompany', { advId: item.id })}>
      <View className='flex-row items-center'>
        {/* <FastImage
          className='w-10 h-10 rounded'
          source={{
              uri: item.img,
            priority: FastImage.priority.normal
          }}
          resizeMode={FastImage.resizeMode.cover}
        /> */}
        <View className='w-10 h-10 rounded bg-gray-2' />
        <View className='ml-2'>
          <Text className='font-inter font-light text-[16px] text-lm-primary'>
            {item.campaign_name}
          </Text>
          <View className='flex-row items-center mt-2'>
            {/* <View
            className={`rounded px-1 py-[2px] w-auto mr-3 ${
              item.status === 'Pending'
                ? 'bg-yellow-2'
                : item.status === 'Need edit'
                ? 'bg-blue-11'
                : 'bg-red-6'
            }`}>
            <Text
              className={` font-inter font-light text-[14px] text-lm-primary`}>
              {item.status}
            </Text>
          </View> */}
            <View className='rounded px-1 py-[2px] w-auto mr-3 bg-yellow-2'>
              <Text
                className={` font-inter font-light text-[14px] text-lm-primary`}>
                Pending
              </Text>
            </View>
            <Text className='font-inter font-light text-[14px] text-gray-3'>
              {getFullDate(item.updated_at)}
            </Text>
          </View>
        </View>
      </View>
      <View className='flex-row items-center'>
        <Text className='font-inter font-light text-[16px] text-lm-primary mr-4'>
          $ 0
        </Text>
        <IconButton onPress={() => handleOpenSheet(item)}>
          <MoreInfoIcon />
        </IconButton>
      </View>
    </TouchableOpacity>
  );
}

export default InReviewTab;
