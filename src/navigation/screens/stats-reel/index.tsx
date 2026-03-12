import { useEffect, useRef, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import CountryFlag from 'react-native-country-flag';
import ScreenHeader from 'components/screen-header';
import IconButton from 'components/icon-button';
import LoadingModal from 'components/modals/loading';
import SearchReels from 'components/search-reels';
import UserAvatar from 'components/avatar/user';
import type { RootStackScreenProps } from 'types/navigation';
import { getStatReel } from 'services/reels/get-stat-reel';
import { getlikesReel } from 'services/reels/get-likes-reel';
import { getRepostsReel } from 'services/reels/get-reposts-reel';
import { getProfile } from 'services/user';
import useFollow from 'services/user/use-follow';
import { formatDateForStatReel } from 'lib/utils/date';
import { showErrorToast, showSuccessToast } from 'lib/utils/toast';
import useUser from 'store/user';
import ReelStatIcon from 'assets/svgs/reel-stat.svg';
import EyeIcon from 'assets/svgs/eye-reels.svg';
import HeartReelIcon from 'assets/svgs/heart-reels.svg';
import CommentIcon from 'assets/svgs/chats-reels.svg';
import ShareIcon from 'assets/svgs/share-reels.svg';
import PostReelIcon from 'assets/svgs/post-reels.svg';
import RepostIcon from 'assets/svgs/repost.svg';
import HeartFullIcon from 'assets/svgs/heart-full-2.svg';
import FollowReelIcon from 'assets/svgs/follow-reel.svg';
import ChatIcon from 'assets/svgs/chat-reels.svg';
import RepostFullIcon from 'assets/svgs/repost-full.svg';
import { getCountriesReel } from 'services/reels/get-countries-reel';
import { countryCodes } from './country-codes';
import StyledVideo from 'components/styled/video';

function StatsReelScreen({
  navigation,
  route
}: RootStackScreenProps<'StatsReel'>) {
  const url = route.params?.url;
  const reelId = route.params?.reelId;
  const created = route.params?.created;
  const isVideo = url
    ? url.endsWith('.mp4') ||
      url.endsWith('.mov') ||
      url.endsWith('.avi') ||
      url.endsWith('.MP4') ||
      url.endsWith('.mkv') ||
      url.endsWith('.m4v') ||
      url.endsWith('.flv')
    : false;
  const videoPlayerRef = useRef<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [statReel, setStatReel] = useState<{
    views: number;
    likes: number;
    comments: number;
    shares: number;
  } | null>(null);
  const [filterType, setFilterType] = useState<
    'THIS_YEAR' | 'THIS_MONTH' | 'THIS_WEEK'
  >('THIS_YEAR');
  const [activeTab, setActiveTab] = useState<'views' | 'likes' | 'reposts'>(
    'views'
  );
  const user = useUser(state => state.user);
  const { mutate: follow } = useFollow();
  const setUser = useUser(state => state.setUser);
  const [searchValue, setSearchValue] = useState('');
  const [likesReel, setLikesReel] = useState<
    {
      is_following: boolean;
      is_follower: boolean;
      user: {
        id: number;
        user_id: string;
        username: string;
        nickname: string;
        profile_photo: string;
      };
    }[]
  >([]);
  const [repostsReel, setRepostsReel] = useState<
    {
      is_following: boolean;
      is_follower: boolean;
      user: {
        id: number;
        user_id: string;
        username: string;
        nickname: string;
        profile_photo: string;
      };
    }[]
  >([]);
  const [countriesReel, setCountriesReel] = useState<
    {
      country: string;
      views: number;
    }[]
  >([]);

  // Перевірка наявності обов'язкових параметрів
  useEffect(() => {
    if (!url || !reelId || !created) {
      console.error('Missing required params for StatsReel:', {
        url,
        reelId,
        created
      });
      navigation.goBack();
    }
  }, [url, reelId, created, navigation]);

  useEffect(() => {
    if (reelId) {
      fetchReelCountriesData();
      fetchReelLikesData();
      fetchReelRepostsData();
    }
  }, [reelId]);

  useEffect(() => {
    if (reelId && filterType) {
      fetchReelData();
    }
  }, [reelId, filterType]);

  // Якщо параметри відсутні, показуємо завантаження
  if (!url || !reelId || !created) {
    return <LoadingModal />;
  }

  function handleNavigateToChat(user_id: string) {
    if (user_id) {
      navigation.navigate('BottomTabs', {
        screen: 'ChatsStack',
        params: {
          screen: 'Messages',
          params: {
            userId: user_id as string,
            chatUser: ''
          }
        }
      });
    }
  }

  function handleFollow(user_id: string, username: string) {
    const changeFollowFunc = follow;

    changeFollowFunc(user_id, {
      onSuccess: async () => {
        showSuccessToast(`Now you are following ${username}`);

        setLikesReel(prev =>
          prev.map(item =>
            item.user.user_id === user_id
              ? {
                  ...item,
                  is_follower: !item.is_follower
                }
              : item
          )
        );

        const res = await getProfile();
        if (res?.success && res?.data) {
          setUser(res.data);
        }
      },
      onError: (error: any) => {
        const errorMessage = error?.response?.data?.error;
        showErrorToast(errorMessage);
      }
    });
  }

  function renderReelContent() {
    if (!url) return null;

    return (
      <View className='rounded-3xl border border-gray-2 relative overflow-hidden'>
        {isVideo ? (
          <StyledVideo
            ref={videoPlayerRef}
            source={{ uri: url }}
            resizeMode='cover'
            repeat={false}
            style={{
              width: 134,
              height: 239
            }}
            volume={1}
            onError={error => console.error('Video error in StatsReel:', error)}
          />
        ) : (
          <FastImage
            className='object-cover'
            style={{
              width: 134,
              height: 239
            }}
            source={{
              uri: url,
              priority: FastImage.priority.normal
            }}
            resizeMode={FastImage.resizeMode.cover}
            onError={() =>
              console.error('Image error in StatsReel for URL:', url)
            }
          />
        )}
        {created && (
          <View className='absolute bottom-[11px] left-0 right-0 flex-1'>
            <Text className='text-center font-inter font-normal text-[13px] text-lm-primary'>
              {formatDateForStatReel(created)}
            </Text>
          </View>
        )}
      </View>
    );
  }

  const fetchReelData = async () => {
    try {
      if (!reelId) {
        console.warn('reelId is missing, cannot fetch reel data');
        return;
      }

      setIsLoading(true);
      const res = await getStatReel(reelId, filterType);

      if (res.success) {
        setStatReel(res.data);
      }
    } catch (e) {
      console.log('Error fetch post: ' + e);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchReelCountriesData = async () => {
    try {
      if (!reelId) {
        console.warn('reelId is missing, cannot fetch countries data');
        return;
      }

      const res = await getCountriesReel(reelId);

      if (res.success) {
        setCountriesReel(res.data);
      }
    } catch (e) {
      console.log('Error fetch post: ' + e);
    }
  };

  const fetchReelLikesData = async () => {
    try {
      if (!reelId) {
        console.warn('reelId is missing, cannot fetch likes data');
        return;
      }

      const res = await getlikesReel(reelId);

      if (res.success) {
        setLikesReel(res.data);
      }
    } catch (e) {
      console.log('Error fetch post: ' + e);
    }
  };

  const fetchReelRepostsData = async () => {
    try {
      if (!reelId) {
        console.warn('reelId is missing, cannot fetch reposts data');
        return;
      }

      const res = await getRepostsReel(reelId);

      if (res.success) {
        setRepostsReel(res.data);
      }
    } catch (e) {
      console.log('Error fetch post: ' + e);
    }
  };

  const getCountryCode = (countryName: string): string | undefined => {
    const entry = Object.entries(countryCodes).find(
      ([, name]) => name.toLowerCase() === countryName.toLowerCase()
    );
    return entry?.[0];
  };

  return isLoading && !statReel && reelId ? (
    <LoadingModal />
  ) : (
    <SafeAreaView className='flex-1' edges={['left', 'right', 'bottom']}>
      <ScreenHeader
        title='Reel stats'
        customHandle={() => (step === 1 ? navigation.goBack() : setStep(1))}
        rightElement={
          <IconButton
            onPress={() => setStep(2)}
            className={step === 1 ? 'mr-4' : 'mr-[42px]'}>
            {step === 1 && <ReelStatIcon />}
          </IconButton>
        }
        st='flex-row justify-between'
        textStyles='text-center'
      />
      {step === 1 && (
        <ScrollView
          className='pt-[42px] px-[25px]'
          contentContainerStyle={{ paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}>
          <View className='items-center relative'>{renderReelContent()}</View>
          <View className='p-[6px] rounded-2xl border border-gray-2 bg-[#00000033] flex-row mt-[64px]'>
            <TouchableOpacity
              className={`w-1/3 py-2 rounded-xl ${
                filterType === 'THIS_YEAR' && 'bg-blue-18'
              }`}
              onPress={() => setFilterType('THIS_YEAR')}>
              <Text
                className={`text-center font-inter font-normal text-[14px] ${
                  filterType === 'THIS_YEAR'
                    ? 'text-lm-primary'
                    : 'text-gray-20'
                }`}>
                This year
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className={`w-1/3 py-2 rounded-xl  ${
                filterType === 'THIS_MONTH' && 'bg-blue-18'
              }`}
              onPress={() => setFilterType('THIS_MONTH')}>
              <Text
                className={`text-center font-inter font-normal text-[14px] ${
                  filterType === 'THIS_MONTH'
                    ? 'text-lm-primary'
                    : 'text-gray-20'
                }`}>
                This month
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className={`w-1/3 py-2 rounded-xl  ${
                filterType === 'THIS_WEEK' && 'bg-blue-18'
              }`}
              onPress={() => setFilterType('THIS_WEEK')}>
              <Text
                className={`text-center font-inter font-normal text-[14px] ${
                  filterType === 'THIS_WEEK'
                    ? 'text-lm-primary'
                    : 'text-gray-20'
                }`}>
                This week
              </Text>
            </TouchableOpacity>
          </View>
          <View className='mt-6 flex-row items-center'>
            <View className='pr-2 flex-1'>
              <View className='bg-dm-primary p-4 rounded-2xl pr-2 h-[140px]'>
                <View className='w-[36px] h-[36px] rounded-full border border-gray-2 items-center justify-center'>
                  <EyeIcon />
                </View>
                <Text className='font-inter font-normal text-[14px] text-gray-21 mt-[22px]'>
                  Views
                </Text>
                <Text className='font-inter font-semibold text-[24px] text-lm-primary mt-[5px]'>
                  {statReel?.views}
                </Text>
              </View>
            </View>
            <View className='flex-1 pl-2'>
              <View className=' bg-dm-primary p-4 rounded-2xl h-[140px]'>
                <View className='w-[36px] h-[36px] rounded-full border border-gray-2 items-center justify-center'>
                  <HeartReelIcon width={18} height={18} />
                </View>
                <Text className='font-inter font-normal text-[14px] text-gray-21 mt-[22px]'>
                  Likes
                </Text>
                <Text className='font-inter font-semibold text-[24px] text-lm-primary mt-[5px]'>
                  {statReel?.likes}
                </Text>
              </View>
            </View>
          </View>
          <View className='mt-4 flex-row items-center pb-3'>
            <View className='pr-2 flex-1'>
              <View className='bg-dm-primary p-4 rounded-2xl pr-2 h-[140px]'>
                <View className='w-[36px] h-[36px] rounded-full border border-gray-2 items-center justify-center'>
                  <CommentIcon width={18} height={18} />
                </View>
                <Text className='font-inter font-normal text-[14px] text-gray-21 mt-[22px]'>
                  Comments
                </Text>
                <Text className='font-inter font-semibold text-[24px] text-lm-primary mt-[5px]'>
                  {statReel?.comments}
                </Text>
              </View>
            </View>
            <View className='flex-1 pl-2'>
              <View className=' bg-dm-primary p-4 rounded-2xl h-[140px]'>
                <View className='w-[36px] h-[36px] rounded-full border border-gray-2 items-center justify-center'>
                  <ShareIcon width={18} height={18} />
                </View>
                <Text className='font-inter font-normal text-[14px] text-gray-21 mt-[22px]'>
                  Reposts
                </Text>
                <Text className='font-inter font-semibold text-[24px] text-lm-primary mt-[5px]'>
                  {statReel?.shares}
                </Text>
              </View>
            </View>
          </View>
        </ScrollView>
      )}
      {step === 2 && (
        <View className='flex-1 pt-2 px-4'>
          <View className='flex-row items-center'>
            <TouchableOpacity
              className={`flex-row items-center py-[6px] px-3 rounded-xl ${
                activeTab === 'views' && 'bg-blue-2'
              }`}
              onPress={() => setActiveTab('views')}>
              <PostReelIcon width={18} height={18} />
              <Text className='font-inter font-normal text-[15px] text-lm-primary ml-2'>
                Views
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className={`flex-row items-center py-[6px] px-3 rounded-xl ${
                activeTab === 'likes' && 'bg-blue-2'
              }`}
              onPress={() => setActiveTab('likes')}>
              <HeartReelIcon width={18} height={18} />
              <Text className='font-inter font-normal text-[15px] text-lm-primary ml-2'>
                Likes
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className={`flex-row items-center py-[6px] px-3 rounded-xl ${
                activeTab === 'reposts' && 'bg-blue-2'
              }`}
              onPress={() => setActiveTab('reposts')}>
              <RepostIcon width={18} height={18} />
              <Text className='font-inter font-normal text-[15px] text-lm-primary ml-2'>
                Reposts
              </Text>
            </TouchableOpacity>
          </View>
          {activeTab === 'views' && (
            <View className='mt-[22px] flex-1'>
              <Text className='font-inter font-medium text-[18px] text-lm-primary mb-3'>
                Viewers by country
              </Text>
              <FlashList
                data={countriesReel}
                estimatedItemSize={200}
                keyExtractor={(_, index) => index.toString()}
                showsVerticalScrollIndicator={false}
                extraData={searchValue}
                renderItem={({ item }) => {
                  const countryCode = getCountryCode(item.country);

                  return (
                    <View className='flex-row items-center justify-between my-[16px]'>
                      <View className='flex-row items-center space-x-2'>
                        <View className='w-5 h-5 overflow-hidden rounded-full'>
                          {countryCode && (
                            <CountryFlag
                              isoCode={countryCode}
                              size={20}
                              style={{ width: 20, height: 20 }}
                            />
                          )}
                        </View>
                        <Text className='font-inter font-normal text-[14px] text-lm-primary'>
                          {item.country}
                        </Text>
                      </View>
                      <Text className='font-inter font-normal text-[14px] text-gray-22'>
                        {item.views}
                      </Text>
                    </View>
                  );
                }}
                onEndReachedThreshold={0.5}
              />
            </View>
          )}
          {activeTab === 'likes' && (
            <View className='mt-[22px] flex-1'>
              <View className='mb-[22px]'>
                <SearchReels
                  value={searchValue}
                  handleChange={setSearchValue}
                  placeholder='Search'
                />
              </View>
              <FlashList
                data={likesReel}
                estimatedItemSize={200}
                keyExtractor={item => item.user.id.toString()}
                showsVerticalScrollIndicator={false}
                extraData={searchValue}
                renderItem={({ item }) => (
                  <TouchableOpacity className='flex-row items-center justify-between my-[10px]'>
                    <View className='flex-row items-center'>
                      <View className='relaive'>
                        <UserAvatar
                          category={'GRAY'}
                          className='w-10 h-10'
                          source={{ uri: item?.user?.profile_photo as string }}
                        />
                        <View className='w-[18px] h-[18px] rounded-full bg-red-8 absolute bottom-[-2px] right-[-2px] items-center justify-center'>
                          <HeartFullIcon color='white' />
                        </View>
                      </View>
                      <Text className='font-inter font-normal text-[15px] text-lm-primary ml-4'>
                        {item?.user?.nickname}
                      </Text>
                    </View>
                    {user?.user_id !== item?.user?.user_id && (
                      <View>
                        {item.is_follower ? (
                          <IconButton
                            onPress={() =>
                              handleNavigateToChat(item?.user?.user_id)
                            }>
                            <ChatIcon width={24} height={24} />
                          </IconButton>
                        ) : (
                          <IconButton
                            onPress={() =>
                              handleFollow(
                                item?.user?.user_id,
                                item?.user?.username
                              )
                            }>
                            <FollowReelIcon />
                          </IconButton>
                        )}
                      </View>
                    )}
                  </TouchableOpacity>
                )}
                onEndReachedThreshold={0.5}
              />
            </View>
          )}
          {activeTab === 'reposts' && (
            <View className='mt-[22px] flex-1'>
              <View className='mb-[22px]'>
                <SearchReels
                  value={searchValue}
                  handleChange={setSearchValue}
                  placeholder='Search'
                />
              </View>
              <FlashList
                data={repostsReel}
                estimatedItemSize={200}
                keyExtractor={item => item.user.id.toString()}
                showsVerticalScrollIndicator={false}
                extraData={searchValue}
                renderItem={({ item }) => (
                  <TouchableOpacity className='flex-row items-center justify-between my-[10px]'>
                    <View className='flex-row items-center'>
                      <View className='relaive'>
                        <UserAvatar
                          category={'GRAY'}
                          className='w-10 h-10'
                          source={{ uri: item?.user?.profile_photo as string }}
                        />
                        <View className='w-[18px] h-[18px] rounded-full bg-[#4e8b37] absolute bottom-[-2px] right-[-2px] items-center justify-center'>
                          <RepostFullIcon />
                        </View>
                      </View>
                      <Text className='font-inter font-normal text-[15px] text-lm-primary ml-4'>
                        {item?.user?.nickname}
                      </Text>
                    </View>
                    {user?.user_id !== item?.user?.user_id && (
                      <View>
                        {item.is_follower ? (
                          <IconButton
                            onPress={() =>
                              handleNavigateToChat(item?.user?.user_id)
                            }>
                            <ChatIcon width={24} height={24} />
                          </IconButton>
                        ) : (
                          <IconButton
                            onPress={() =>
                              handleFollow(
                                item?.user?.user_id,
                                item?.user?.username
                              )
                            }>
                            <FollowReelIcon />
                          </IconButton>
                        )}
                      </View>
                    )}
                  </TouchableOpacity>
                )}
                onEndReachedThreshold={0.5}
              />
            </View>
          )}
        </View>
      )}
    </SafeAreaView>
  );
}

export default StatsReelScreen;
