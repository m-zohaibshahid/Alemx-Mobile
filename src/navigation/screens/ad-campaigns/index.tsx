import { useCallback, useRef, useState } from 'react';

import { Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useNavigation } from '@react-navigation/native';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { FlashList } from '@shopify/flash-list';

import ScreenHeader from 'components/screen-header';
import IconButton from 'components/icon-button';
import type { MenuSheetButtonProps } from 'components/menu-sheet-button';
import ActionSheet from 'components/bottom-sheets/action-sheet';
import LoadingModal from 'components/modals/loading';
import TextSecondary from 'components/typography/text-secondary';
import MenuSheet from 'components/bottom-sheets/menu-sheet';
import MenuSheetButton from 'components/menu-sheet-button';

import type { RootStackScreenProps } from 'types/navigation';

import PlusIcon from 'assets/svgs/plus-tiny.svg';
import PlusBtnIcon from 'assets/svgs/btnPlus.svg';
import PostChatIcon from 'assets/svgs/postChat.svg';

import useCampaings, { CampaingData } from 'services/adv/get-campaings';
import InReviewTab from './tabs/in-review-tab';

const tabs = ['In review', 'Active', 'Completed'] as const;

function AdCampaignsScreen() {
  const [selectedTab, setSelectedTab] = useState<(typeof tabs)[number]>(
    tabs[0]
  );
  const navigation =
    useNavigation<RootStackScreenProps<'BottomTabs'>['navigation']>();
  const [actionSheetItem, setActionSheetItem] = useState<CampaingData | null>(
    null
  );
  const sheetRef = useRef<BottomSheetModal>(null);
  const { data: dataCampaings, isLoading } = useCampaings();
  const menuSheetRef = useRef<BottomSheetModal>(null);

  const handleMenuPress = useCallback(() => {
    menuSheetRef.current?.present();
  }, []);

  const handleSheetDismiss = useCallback(() => {
    if (menuSheetRef?.current) {
      menuSheetRef.current.dismiss();
    }
  }, [menuSheetRef]);

  const menuBtns: MenuSheetButtonProps[] = [
    {
      icon: (
        <View className='mb-[1px]'>
          <PlusBtnIcon width={22} height={22} color='#717171' />
        </View>
      ),
      text: 'Create new ad',
      onPress: () => {
        navigation.navigate('AddAdv');
        handleSheetDismiss();
      }
    },
    {
      icon: (
        <View className='mb-[1px]'>
          <PostChatIcon width={22} height={22} color='#717171' />
        </View>
      ),
      text: 'Use existing publication',
      onPress: () => {
        navigation.navigate('ChoosePublication');
        handleSheetDismiss();
      }
    }
  ];

  const handleOpenSheet = useCallback((item: any) => {
    setActionSheetItem(item);

    sheetRef.current?.present();
  }, []);

  const tabData = [
    { id: 'In review', data: dataCampaings?.data || [] },
    {
      id: 'Active',
      data: []
    },
    {
      id: 'Completed',
      data: []
    }
  ];

  const { data } = tabData.find(tab => tab.id === selectedTab) || {
    data: []
  };

  const handleCloseSheet = useCallback(() => {
    sheetRef.current?.dismiss();
    setActionSheetItem(null);
  }, []);

  function handleEditAd() {
    if (actionSheetItem) {
      navigation.navigate('EditAdv', { advId: actionSheetItem.id });
      handleCloseSheet();
      setActionSheetItem(null);
    }
  }

  return (
    <SafeAreaView className='flex-1' edges={['bottom', 'left', 'right']}>
      <ScreenHeader title='Ad campaigns' />
      {isLoading && <LoadingModal />}
      {/* {selectedTab === 'Active' && (
            <View
              className='mx-4 mt-5'
              style={{
                gap: 8
              }}>
              {activeData.map((item, index) => (
                <TouchableOpacity
                  key={index}
                  className='py-3 px-4 bg-dm-primary border border-gray-2 rounded-lg flex-row items-center justify-between'
                  onPress={() => navigation.navigate('PreviewCompany')}>
                  <View className='flex-row items-center'>
                    <FastImage
                      className='w-10 h-10 rounded'
                      source={{
                        uri: item.img,
                        priority: FastImage.priority.normal
                      }}
                      resizeMode={FastImage.resizeMode.cover}
                    />
                    <View className='ml-2'>
                      <Text className='font-inter font-light text-[16px] text-lm-primary'>
                        {item.title}
                      </Text>
                      <Text className='font-inter font-light text-[14px] text-gray-3 mt-1'>
                        {item.date}
                      </Text>
                    </View>
                  </View>
                  <Text className='font-inter font-light text-[16px] text-lm-primary'>
                    {item.price}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
          {selectedTab === 'Completed' && (
            <View
              className='mx-4 mt-5'
              style={{
                gap: 8
              }}>
              {completedData.map((item, index) => (
                <TouchableOpacity
                  key={index}
                  className='py-3 px-4 bg-dm-primary border border-gray-2 rounded-lg'
                  onPress={() => navigation.navigate('PreviewCompany')}>
                  <View className='flex-row items-center justify-between border-b border-blue-2 pb-3'>
                    <View className='flex-row items-center'>
                      <FastImage
                        className='w-10 h-10 rounded'
                        source={{
                          uri: item.img,
                          priority: FastImage.priority.normal
                        }}
                        resizeMode={FastImage.resizeMode.cover}
                      />
                      <View className='ml-2'>
                        <Text className='font-inter font-light text-[16px] text-lm-primary'>
                          {item.title}
                        </Text>
                        <Text className='font-inter font-light text-[14px] text-gray-3 mt-1'>
                          {item.date}
                        </Text>
                      </View>
                    </View>
                    <Text className='font-inter font-light text-[16px] text-lm-primary'>
                      {item.price}
                    </Text>
                  </View>
                  <View className='flex-row items-center justify-end mt-2'>
                    <TouchableOpacity className='rounded-lg justify-center items-center h-[28px] border border-red-1 px-[10px]'>
                      <Text className='font-inter font-medium text-[12px] text-gray-1'>
                        Run again
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity className='rounded-lg justify-center items-center h-[28px] border border-red-1 px-[10px] ml-2'>
                      <Text className='font-inter font-medium text-[12px] text-gray-1'>
                        Refund
                      </Text>
                    </TouchableOpacity>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )} */}
      <View className='flex-row items-center justify-between my-3 px-5'>
        {tabs.map((item, index) => (
          <TouchableOpacity
            key={index}
            className={`flex-1 justify-center items-center border-b h-8 ${
              selectedTab === item ? 'border-red-1' : 'border-transparent'
            }`}
            onPress={() =>
              setSelectedTab(item as 'In review' | 'Active' | 'Completed')
            }>
            <Text
              className={`text-xs font-normal ${
                selectedTab === item ? 'opacity-100' : 'opacity-30'
              } text-white`}>
              {item}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      <FlashList
        data={data}
        estimatedItemSize={200}
        keyExtractor={item => item.id.toString()}
        ListHeaderComponent={
          <View>
            {data.length === 0 && (
              <TextSecondary className='text-center flex-1 mt-2'>
                No results found
              </TextSecondary>
            )}
          </View>
        }
        renderItem={({ item }: { item: CampaingData }) => (
          <View
            className='mx-4 mt-5'
            style={{
              gap: 8
            }}>
            {selectedTab === 'In review' && (
              <InReviewTab
                key={item.id}
                item={item}
                handleOpenSheet={handleOpenSheet}
              />
            )}
          </View>
        )}
        ListFooterComponent={<View className='h-[100px]' />}
        onEndReachedThreshold={0.5}
      />
      <View className='relative bg-red'>
        <IconButton
          className='bg-red p-4 rounded-full w-16 h-16 justify-center items-center absolute bottom-6 right-6'
          onPress={handleMenuPress}>
          <PlusIcon />
        </IconButton>
      </View>
      <MenuSheet ref={menuSheetRef} height={menuBtns.length * 50}>
        {menuBtns.map(btn => (
          <MenuSheetButton
            key={btn.text}
            icon={btn.icon}
            text={btn.text}
            onPress={btn.onPress}
          />
        ))}
      </MenuSheet>
      <ActionSheet height={296} ref={sheetRef} isLine>
        <Text className='font-inter font-normal text-[20px] text-lm-primary text-center mt-6'>
          {actionSheetItem?.campaign_name}
        </Text>
        <View className='justify-center flex-row mt-2'>
          <View className='rounded px-1 py-[2px] w-auto mr-3 bg-yellow-2'>
            <Text
              className={` font-inter font-light text-[14px] text-lm-primary`}>
              Pending
            </Text>
          </View>
        </View>
        <View>
          <Text className='font-inter font-light text-[16px] text-gray-14 mt-6 text-center mx-[33px]'>
            Your ad campaign needs editing
          </Text>
          <View className='flex-row items-center mt-[69px]'>
            <TouchableOpacity
              className='rounded-lg justify-center items-center h-[49px] border border-red-1 flex-1'
              onPress={handleCloseSheet}>
              <Text className='font-inter text-sm font-semibold text-lm-primary'>
                OK
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className='rounded-lg justify-center items-center h-[49px] border border-red-1 flex-1 ml-2'
              onPress={handleEditAd}>
              <Text className='font-inter text-sm font-semibold text-lm-primary'>
                EDIT
              </Text>
            </TouchableOpacity>
          </View>
        </View>
        {/* {actionSheetItem?.status === 'Pending' && (
          <Text className='font-inter font-light text-[16px] text-gray-14 mt-6 text-center mx-[33px]'>
            Your ad campaign is pending approval
          </Text>
        )}
        {actionSheetItem?.status === 'Need edit' && (
          <View>
            <Text className='font-inter font-light text-[16px] text-gray-14 mt-6 text-center mx-[33px]'>
              Your ad campaign needs editing
            </Text>
            <View className='flex-row items-center mt-[69px]'>
              <TouchableOpacity className='rounded-lg justify-center items-center h-[49px] border border-red-1 flex-1'>
                <Text className='font-inter text-sm font-semibold text-lm-primary'>
                  OK
                </Text>
              </TouchableOpacity>
              <TouchableOpacity className='rounded-lg justify-center items-center h-[49px] border border-red-1 flex-1 ml-2'>
                <Text className='font-inter text-sm font-semibold text-lm-primary'>
                  EDIT
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        {actionSheetItem?.status === 'Rejected' && (
          <View className='mx-[33px]'>
            <Text className='font-inter font-light text-[16px] text-gray-14 mt-6 text-center '>
              Your ad campaign was rejected due to break our advertisement
              rules.
            </Text>
            <Text className='font-inter font-light text-[16px] text-gray-14 mt-6 text-center'>
              If you have any questions please contact support.
            </Text>
          </View>
        )} */}
      </ActionSheet>
    </SafeAreaView>
  );
}

export default AdCampaignsScreen;
