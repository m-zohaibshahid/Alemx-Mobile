import React, { useState } from 'react';
import { useNavigation } from '@react-navigation/native';

import {
  Dimensions,
  ScrollView,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import ReanimatedCarousel from 'react-native-reanimated-carousel';
import ScreenHeader from 'components/screen-header';
import PieChartComponent from 'components/pie-chart';
import NoticeModal from 'components/NoticeModal';
import ImageWithFilters from 'components/photo-filters';
import LoadingModal from 'components/modals/loading';
import useCampaingStatistics from 'services/adv/get-campaing-statistics';
import { IS_ANDROID } from 'lib/constants/platform';
import { isVideo } from 'lib/utils/is-video';
import { parseFilters } from 'lib/utils/parse-filters';
import type { MediaFile } from '../add-post';
import type { RootStackScreenProps } from 'types/navigation';
import { stopCampaign } from 'services/adv/stop-campaign';
import { showSuccessToast } from 'lib/utils/toast';
import StyledVideo from 'components/styled/video';
interface ImageProps {
  id: number;
  image_id: number;
  post_id: number;
  images: {
    id: number;
    is_paid: boolean;
    filters: string;
    image_url: string;
    payment_data: {
      price: number | null;
      asset: string | null;
    };
  };
}

interface RenderPreviewItemProps {
  item: ImageProps;
}

const width = Dimensions.get('screen').width;
const itemWidth = width * 0.875;

function PreviewCompanyScreen({
  route
}: RootStackScreenProps<'PreviewCompany'>) {
  const advId = route?.params?.advId;
  const { data, isLoading, isError } = useCampaingStatistics(advId);
  const [isVisibleNotice, setIsVisibleNotice] = useState(false);
  const navigation =
    useNavigation<RootStackScreenProps<'BottomTabs'>['navigation']>();

  function renderPreviewItem({ item }: RenderPreviewItemProps) {
    const filters = parseFilters(item.images.filters);
    const photo: MediaFile = {
      id: item.id.toString(),
      uri: item.images.image_url,
      brightness: filters.brightness,
      contrast: filters.contrast,
      saturation: filters.saturation,
      sharpness: filters.sharpness,
      rotation: filters.rotation,
      colorHue: filters.colorHue,
      height: 0,
      width: 0
    };

    return (
      <View
        className={`${
          IS_ANDROID ? 'ml-[0px] mr-[53px]' : 'ml-[27px] mr-[32px]'
        } min-h-[215px] rounded-full`}>
        {isVideo(item?.images?.image_url) ? (
          <StyledVideo
            source={{ uri: item?.images?.image_url }}
            style={{
              width: itemWidth,
              height: '100%'
            }}
            resizeMode='cover'
            repeat
            controls={false}
            className='rounded-2xl overflow-hidden'
            volume={0}
          />
        ) : (
          <ImageWithFilters
            photo={photo}
            brightness={photo.brightness as number}
            contrast={photo.contrast as number}
            saturation={photo.saturation as number}
            sharpness={photo.sharpness as number}
            rotation={photo.rotation as number}
            colorHue={photo.colorHue as number}
            height={215}
            minHeight={215}
          />
        )}
      </View>
    );
  }

  async function handleStopCampaign() {
    try {
      await stopCampaign(data?.data?.campaign_id as number);
      showSuccessToast(`You've successfully stop the company`);
      navigation.goBack();
    } catch (e) {
      console.log('Error stop campaign: ' + e);
    }
  }

  return (
    <SafeAreaView className='flex-1' edges={['bottom', 'left', 'right']}>
      {isLoading && <LoadingModal />}
      <ScreenHeader title={data?.data?.post?.caption as string} />
      <ScrollView className='flex-1'>
        <View className='relative overflow ml-[-12.5px]'>
          <ReanimatedCarousel
            data={
              (data?.data?.post?.post_images as unknown as ImageProps[]) || []
            }
            renderItem={renderPreviewItem}
            width={width + 30}
            height={215}
            scrollAnimationDuration={250}
            loop={false}
            style={{
              zIndex: -10,
              marginTop: 20
            }}
          />
        </View>
        <Text className='font-inter font-normal text-[16px] text-lm-primary mx-4 mt-6'>
          {data?.data?.post?.caption || ''}
        </Text>
        <View className='flex-row items-center justify-between mx-4 h-[137px] mt-[39px]'>
          <View className='bg-dm-primary border border-gray-2 rounded-lg h-full flex-1 p-4 flex-col justify-between'>
            <Text className='font-inter font-normal text-[14px] text-gray-11'>
              Completed unique views
            </Text>
            <Text className='font-inter font-semibold text-[32px] text-lm-primary'>
              {data?.data?.unique_users}
            </Text>
            <Text className='font-inter font-normal text-[14px] text-gray-11'>
              out of {data?.data?.unique_users_required}
            </Text>
          </View>
          <View className='bg-dm-primary border border-gray-2 rounded-lg h-full flex-1 mx-2 p-4 flex-col justify-between'>
            <Text className='font-inter font-normal text-[14px] text-gray-11'>
              Reach
            </Text>
            <Text className='font-inter font-semibold text-[32px] text-lm-primary'>
              {data?.data?.reach}
            </Text>
          </View>
          <View className='bg-dm-primary border border-gray-2 rounded-lg h-full flex-1 p-4 flex-col justify-between'>
            <Text className='font-inter font-normal text-[14px] text-gray-11'>
              Interactions
            </Text>
            <Text className='font-inter font-semibold text-[32px] text-lm-primary'>
              {data?.data?.interactions}
            </Text>
          </View>
        </View>
        <View className='border border-gray-2 rounded-lg bg-dm-primary p-4 mx-4 mt-2'>
          <Text className='text-gray-11 font-inter font-normal text-[14px]'>
            Genders
          </Text>
          <View className='flex-row items-center mr-[84px] mt-[9px]'>
            <Text className='font-inter font-normal text-[11px] text-lm-primary'>
              Male
            </Text>
            <LinearGradient
              colors={['rgba(0, 171, 109, 0)', 'rgba(0, 171, 109, 1)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={{
                height: 24,
                borderRadius: 8,
                marginHorizontal: 10,
                width: `${data?.data?.male_percentage as number}%`
              }}
            />
            <Text className='font-inter font-bold text-[11px] text-lm-primary'>
              {data?.data?.male_percentage}%
            </Text>
          </View>
          <View className='flex-row items-center mr-[84px] mt-[5px]'>
            <Text className='font-inter font-normal text-[11px] text-lm-primary'>
              Female
            </Text>
            <LinearGradient
              colors={['rgba(193, 27, 23, 0)', 'rgba(193, 27, 23, 1)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={{
                height: 24,
                borderRadius: 8,
                marginHorizontal: 10,
                width: `${data?.data?.female_percentage as number}%`
              }}
            />
            <Text className='font-inter font-bold text-[11px] text-lm-primary'>
              {data?.data?.female_percentage}%
            </Text>
          </View>
        </View>
        <View className='flex-row items-center justify-between mx-4 min-h-[185px] h-auto mt-2'>
          <View className='bg-dm-primary border border-gray-2 rounded-lg h-full flex-1 p-4 mr-1'>
            <Text className='text-gray-11 font-inter font-normal text-[14px] mb-4'>
              Genders
            </Text>
            <PieChartComponent data={data?.data?.country_percent} />
          </View>
          <View className='bg-dm-primary border border-gray-2 rounded-lg h-full flex-1 p-4 ml-1 relative'>
            <Text className='text-gray-11 font-inter font-normal text-[14px]'>
              Age
            </Text>
            <ScrollView
              className='flex-row mt-4'
              horizontal
              showsHorizontalScrollIndicator={false}>
              {data?.data?.age_percentages &&
                Object.entries(data.data.age_percentages).length > 0 &&
                Object.entries(data.data.age_percentages).map(
                  ([title, percent], index) => (
                    <View className='relative items-center' key={index}>
                      <View className='h-[115px] w-[4px] bg-blue-13 justify-end'>
                        <View
                          style={{ height: (percent / 100) * 125 }}
                          className='w-full bg-yellow-3'
                        />
                      </View>
                      <Text className='font-inter text-[11px] text-lm-primary font-normal rotate-[-45deg] mt-3'>
                        {title}
                      </Text>
                    </View>
                  )
                )}
            </ScrollView>
          </View>
        </View>
        <TouchableOpacity
          className=' border border-red-1 rounded-lg justify-center items-center h-[49px] mx-4 mt-[28px]'
          onPress={() => setIsVisibleNotice(true)}>
          <Text className='font-inter text-sm font-semibold text-lm-primary'>
            STOP
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className=' border border-red-1 rounded-lg justify-center items-center h-[49px] mx-4 mt-2'
          onPress={() => navigation.navigate('RefundCompany')}>
          <Text className='font-inter text-sm font-semibold text-lm-primary'>
            REQUEST REFUND
          </Text>
        </TouchableOpacity>
      </ScrollView>
      <NoticeModal
        isOpen={isVisibleNotice}
        setIsOpen={setIsVisibleNotice}
        title='You are going to stop your ad campaign. Are you sure?'
        btnText='STOP CAMPAIGN'
        handleBtnClick={handleStopCampaign}
        type='bad'
      />
    </SafeAreaView>
  );
}

export default PreviewCompanyScreen;
