import React, { useMemo, useState, useCallback, useRef } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FastImage from 'react-native-fast-image';
import { CompositeScreenProps } from '@react-navigation/native';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import type { MenuSheetButtonProps } from 'components/menu-sheet-button';
import ScreenHeader from 'components/screen-header';
import SearchBar from 'components/ui/search-bar';
import IconButton from 'components/icon-button';
import ViewMediaPopup from 'components/view-media-popup';
import MenuSheet from 'components/bottom-sheets/menu-sheet';
import MenuSheetButton from 'components/menu-sheet-button';
import useUser from 'store/user';
import PurchasedContentFilter from 'lib/constants/purchased-content-filter';
import type { User } from 'types/base/User';

import type {
  MyProfileStackScreenProps,
  RootStackScreenProps
} from 'types/navigation';

import FilterIcon from 'assets/svgs/filter-type-2.svg';
import DocumentIcon from 'assets/svgs/document.svg';
import PointsIcon from 'assets/svgs/points.svg';
import PenIcon from 'assets/svgs/pen.svg';
import TrashIcon from 'assets/svgs/trash.svg';
import StyledVideo from 'components/styled/video';

type ScreenProps = CompositeScreenProps<
  RootStackScreenProps<'MyProfile'>,
  MyProfileStackScreenProps<'MyFollowers'>
>;

function PurchasedContentScreen({ navigation }: ScreenProps) {
  const [activeTab, setActiveTab] = useState<'content' | 'profit'>('content');
  const [searchText, setSearchText] = useState('');
  const user = useUser(state => state.user);
  const [data, setData] = useState({
    files: [
      {
        id: 1,
        link: 'https://dpgpxxmt6druy.cloudfront.net/photos/9e5e2dd49b324540af715f6d8e1caa51/posts/unpaid/ae15e171.pdf',
        price: 10.0
      },
      {
        id: 2,
        link: 'https://dpgpxxmt6druy.cloudfront.net/photos/9e5e2dd49b324540af715f6d8e1caa51/posts/unpaid/ae15e171.pdf',
        price: 15.0
      },
      {
        id: 3,
        link: 'https://dpgpxxmt6druy.cloudfront.net/photos/9e5e2dd49b324540af715f6d8e1caa51/posts/unpaid/ae15e171.pdf',
        price: 20.0
      }
    ],
    photos: [
      {
        id: 4,
        link: 'https://dpgpxxmt6druy.cloudfront.net/photos/9e5e2dd49b324540af715f6d8e1caa51/posts/unpaid/baa6311b.png'
      },
      {
        id: 5,
        link: 'https://dpgpxxmt6druy.cloudfront.net/photos/9e5e2dd49b324540af715f6d8e1caa51/posts/unpaid/baa6311b.png'
      },
      {
        id: 6,
        link: 'https://dpgpxxmt6druy.cloudfront.net/photos/9e5e2dd49b324540af715f6d8e1caa51/posts/unpaid/baa6311b.png'
      }
    ],
    videos: [
      {
        id: 7,
        link: 'https://dpgpxxmt6druy.cloudfront.net/photos/dd58b4ca1d434e1c90a9a7a5764f4635/posts/unpaid/224cf54f.mp4'
      },
      {
        id: 8,
        link: 'https://dpgpxxmt6druy.cloudfront.net/photos/dd58b4ca1d434e1c90a9a7a5764f4635/posts/unpaid/224cf54f.mp4'
      },
      {
        id: 9,
        link: 'https://dpgpxxmt6druy.cloudfront.net/photos/dd58b4ca1d434e1c90a9a7a5764f4635/posts/unpaid/224cf54f.mp4'
      }
    ]
  });
  const [isVisiblePopup, setIsVisiblePopup] = useState(false);
  const [activeMedia, setActiveMedia] = useState<string | null>(null);
  const filterRef = useRef<BottomSheetModal>(null);
  const menuSheetRef = useRef<BottomSheetModal>(null);

  const handleMenuPress = useCallback(() => {
    menuSheetRef.current?.present();
  }, []);

  const handleSearchValueChange = useCallback((newValue: string) => {
    setSearchText(newValue);
  }, []);

  const formatCurrency = (amount: number) => {
    return `$${amount.toFixed(2)}`;
  };

  const btns: MenuSheetButtonProps[] = [
    {
      icon: <PenIcon color='#717171' />,
      text: 'Rename'
    },
    {
      icon: <TrashIcon color='#717171' />,
      text: 'Delete'
    }
  ];

  function handleCloseMediaPopup() {
    setActiveMedia(null);
    setIsVisiblePopup(false);
  }

  function handleClickMedia(link: string) {
    setActiveMedia(link);
    setIsVisiblePopup(true);
  }

  const handleOpenFilterSheet = useCallback(() => {
    filterRef.current?.present();
  }, []);

  const handleCloseFilterSheet = () => {
    if (filterRef.current) {
      filterRef.current.dismiss();
    }
  };

  return (
    <SafeAreaView className='flex-1' edges={['bottom']}>
      <ScreenHeader
        title='Purchased content'
        customHandle={() => navigation.goBack()}
      />
      <View className='mt-3 mx-4 flex-1'>
        <View className='flex flex-row w-full bg-dm-primary p-1 border border-gray-2 rounded-lg'>
          <TouchableOpacity
            className={`flex-1 justify-center items-center h-8 rounded ${
              activeTab === 'content' ? 'bg-red-1' : 'bg-transparent'
            }`}
            onPress={() => setActiveTab('content')}>
            <Text
              className={`font-inter text-xs font-normal  ${
                activeTab === 'content' ? 'opacity-100' : 'opacity-30'
              } text-white`}>
              Content
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            className={`flex-1 justify-center items-center h-8 rounded ${
              activeTab === 'profit' ? 'bg-red-1' : 'bg-transparent'
            }`}
            onPress={() => setActiveTab('profit')}>
            <Text
              className={`font-inter text-xs font-normal ${
                activeTab === 'profit' ? 'opacity-100' : 'opacity-30'
              } text-white`}>
              Profit
            </Text>
          </TouchableOpacity>
        </View>
        <View className='flex-row items-center mt-6'>
          <SearchBar
            value={searchText}
            handleValueChange={handleSearchValueChange}
            className='flex-1'
          />
          <IconButton
            className='ml-3 w-[40px] h-[40px]'
            onPress={handleOpenFilterSheet}>
            <FilterIcon />
          </IconButton>
        </View>
        <ScrollView showsVerticalScrollIndicator={false}>
          <View className='mt-4'>
            <View className='flex-row items-center'>
              <Text className='font-inter text-xs font-normal text-lm-primary'>
                DOCUMENTS
              </Text>
              <Text className='font-inter text-xs font-normal text-gray-5 ml-1'>
                {data.files.length}
              </Text>
            </View>
            <View className='border-t border-gray-3 mt-4'>
              {data.files.map((file, index) => (
                <View
                  className='flex-row items-center justify-between py-4 border-b border-gray-3 relative'
                  style={{
                    zIndex: 10000 - index
                  }}>
                  <View
                    key={file.id}
                    className='flex flex-row items-center ml-4'>
                    <DocumentIcon />
                    <View className='ml-3'>
                      <Text className='font-inter text-sm font-normal text-txt-dm-primary'>
                        {`${
                          file.link.split('/').pop()?.split('.')[0]
                        }.${file.link.split('.').pop()}` || 'Unknown File'}
                      </Text>
                      <Text className='font-inter text-xs font-normal text-gray-6 mt-1'>
                        {`${file.link.split('.').pop()?.toUpperCase()} File`}
                      </Text>
                    </View>
                  </View>
                  <Text className='font-inter text-xs font-medium text-lm-primary'>
                    {formatCurrency(file.price)}
                  </Text>
                  <IconButton className='rotate-90' onPress={handleMenuPress}>
                    <PointsIcon color='#717171' width={22} height={22} />
                  </IconButton>
                </View>
              ))}
            </View>
          </View>
          <View className='mt-6'>
            <View className='flex-row items-center'>
              <Text className='font-inter text-xs font-normal text-lm-primary'>
                PHOTOS
              </Text>
              <Text className='font-inter text-xs font-normal text-gray-5 ml-1'>
                {data.photos.length}
              </Text>
            </View>
            <View className='mt-4 flex-row flex-wrap'>
              {data.photos.map(photo => (
                <TouchableOpacity
                  className='w-1/2 h-[114px] p-1 relative'
                  key={photo.id}
                  onPress={() => handleClickMedia(photo.link)}>
                  <FastImage
                    className='w-full h-full object-contain rounded'
                    source={{
                      uri: photo.link,
                      priority: FastImage.priority.normal
                    }}
                    resizeMode={FastImage.resizeMode.cover}
                  />
                  <IconButton
                    className='absolute top-[10px] right-[10px] bg-gray-12 rotate-90 w-6 h-6'
                    onPress={handleMenuPress}>
                    <PointsIcon color='white' width={18} height={18} />
                  </IconButton>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          <View className='mt-6'>
            <View className='flex-row items-center'>
              <Text className='font-inter text-xs font-normal text-lm-primary'>
                VIDEOS
              </Text>
              <Text className='font-inter text-xs font-normal text-gray-5 ml-1'>
                {data.videos.length}
              </Text>
            </View>
            <View className='mt-4 flex-row flex-wrap'>
              {data.videos.map(video => (
                <TouchableOpacity
                  className='w-1/2 h-[114px] p-1 relative'
                  key={video.id}
                  onPress={() => handleClickMedia(video.link)}>
                  <StyledVideo
                    source={{ uri: video.link }}
                    style={{
                      width: '100%',
                      height: '100%'
                    }}
                    resizeMode='cover'
                    repeat
                    controls={false}
                    className='rounded overflow-hidden'
                    volume={0}
                  />
                  <IconButton
                    className='absolute top-[10px] right-[10px] bg-gray-12 rotate-90 w-6 h-6'
                    onPress={handleMenuPress}>
                    <PointsIcon color='white' width={18} height={18} />
                  </IconButton>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </ScrollView>
        <ViewMediaPopup
          isOpen={isVisiblePopup}
          setIsOpen={handleCloseMediaPopup}
          media={activeMedia as string}
          isPost={false}
          user={user as User}
        />
        <PurchasedContentFilter
          sheetRef={filterRef}
          handleClose={handleCloseFilterSheet}
        />
        <MenuSheet ref={menuSheetRef} height={btns.length * 50}>
          {btns.map(btn => (
            <MenuSheetButton
              key={btn.text}
              icon={btn.icon}
              text={btn.text}
              onPress={btn.onPress}
            />
          ))}
        </MenuSheet>
      </View>
    </SafeAreaView>
  );
}

export default PurchasedContentScreen;
