import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react';
import {
  AppState,
  Dimensions,
  PanResponder,
  ScrollView,
  Text,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TouchableOpacity } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import FastImage from 'react-native-fast-image';

import useUser from 'store/user';
import { formatSortReelsType } from 'lib/utils/format-types-reels';
import { IS_IOS } from 'lib/constants/platform';

import type { RootStackScreenProps } from 'types/navigation';

import BlurButton from 'components/blur-button';
import IconButton from 'components/icon-button';
import ReelsDropDown from 'components/reels-dropdown';
import ReelsTagText from 'components/reels-tag-text';
import UserAvatar from 'components/avatar/user';

import ArrowDownIcon from 'assets/svgs/arrow-down.svg';
import ChatReelsIcon from 'assets/svgs/chat-reels.svg';
import DislikeReelsIcon from 'assets/svgs/dislike-reels.svg';
import HeartReelsIcon from 'assets/svgs/heart-reels.svg';
import LikeReelsIcon from 'assets/svgs/like-reels.svg';
import PauseReelsIcon from 'assets/svgs/pause-reels.svg';
import PlusIcon from 'assets/svgs/plus.svg';
import PointsIcon from 'assets/svgs/points.svg';
import RepostReelsIcon from 'assets/svgs/report-reels.svg';
import SaveReelsIcon from 'assets/svgs/save-reels.svg';
import ShareReelsIcon from 'assets/svgs/share-reels.svg';
import PersonReelsIcon from 'assets/svgs/person-reels.svg';
import MarkerReelsIcon from 'assets/svgs/marker-reels.svg';
import TaggedPeople from 'components/tagged-people';
import Sound from 'react-native-sound';
import { ReelCreateData } from '../add-reel';
import FilteredImageWrapper from 'components/filtered-image-wrapper';
import { ReelTextsData } from 'types/services/reels';
import StyledVideo from 'components/styled/video';

export interface DropDownReelsType {
  title: string;
  svg?: React.JSX.Element;
  onPress: () => void;
}

function PreviewPublishReelsScreen({
  route,
  navigation
}: RootStackScreenProps<'PreviewPublishReels'>) {
  const reel = route?.params?.reel;
  const [isPause, setIsPause] = useState(false);
  const user = useUser(state => state.user);
  const [isVisibleSort, setIsVisibleSort] = useState(false);
  const [isVisibleMenu, setIsVisibleMenu] = useState(false);
  const [activeSort, setActiveSort] = useState({
    title: 'MY_REELS',
    svg: <LikeReelsIcon />
  });
  const taggedSheetRef = useRef<BottomSheetModal>(null);
  const [musicPlayer, setMusicPlayer] = useState<Sound | null>(null);
  const [wasPlaying, setWasPlaying] = useState(false);
  const [isScreenFocused, setIsScreenFocused] = useState(true);
  const lastActiveItemRef = useRef<ReelCreateData | null>(null);
  const [isAppActive, setIsAppActive] = useState(true);
  const [shouldPlayMusic, setShouldPlayMusic] = useState(false);
  const appState = useRef(AppState.currentState);
  const [musicPosition, setMusicPosition] = useState(0);
  const musicPositionRef = useRef(0);

  const [height, setHeight] = useState(0);

  const menuTypes: DropDownReelsType[] = [
    {
      title: 'SAVE',
      svg: <SaveReelsIcon />,
      onPress: () => {
        handlePressOutside();
      }
    },
    {
      title: 'NOT_INTERESTED',
      svg: <DislikeReelsIcon />,
      onPress: () => {
        handlePressOutside();
      }
    },
    {
      title: 'REPORT',
      svg: <RepostReelsIcon color='white' />,
      onPress: () => {
        handlePressOutside();
      }
    }
  ];

  function handlePressOutside() {
    if (isVisibleSort) {
      setIsVisibleSort(false);
    }

    if (isVisibleMenu) {
      setIsVisibleMenu(false);
    }
  }

  function handleRedirectToProfileUser(user_id: string) {
    if (user?.user_id === user_id) {
      navigation.navigate('MyProfile', {
        screen: 'Profile',
        params: { sentContactEmail: false }
      });
    } else {
      navigation.navigate('PublicProfile', {
        screen: 'Profile',
        params: {
          id: user_id
        }
      });
    }
  }

  function handleRedirectToLocation() {
    if (reel?.location) {
      navigation.navigate('LocationReels', {
        location: {
          name: reel.location.display_name || '',
          city: reel.location.address?.city || '',
          state: reel.location.address?.state || '',
          country: reel.location.address?.country || '',
          latitude: parseFloat(reel.location.lat as string) || 0,
          longitude: parseFloat(reel.location.lon as string) || 0
        }
      });
    }
  }

  function renderItem() {
    const isVideo =
      reel.content.content.uri.endsWith('.mp4') ||
      reel.content.content.uri.endsWith('.mov') ||
      reel.content.content.uri.endsWith('.avi');
    const uri = reel.content.content.uri.startsWith('/')
      ? `file://${reel.content.content.uri}`
      : reel.content.content.uri;

    return (
      <View style={{ height: height, width: '100%' }}>
        <TouchableOpacity
          onPress={() => {
            isVideo && setIsPause(!isPause);
            handlePressOutside();
          }}
          activeOpacity={1}>
          {isVideo ? (
            <StyledVideo
              source={{ uri }}
              resizeMode='cover'
              repeat
              paused={isPause}
              style={{ height: '100%', width: '100%' }}
              volume={1}
            />
          ) : (
            <FilteredImageWrapper
              uri={uri as string}
              filter={reel.content.filter ?? undefined}
              intensity={reel.content.intensity ?? undefined}
              style={{ width: '100%', height: '100%' }}
            />
          )}
        </TouchableOpacity>
        {isPause && isVideo && (
          <View className='absolute w-full h-full justify-center items-center'>
            <BlurButton
              icon={<PauseReelsIcon />}
              handleClick={() => {
                setIsPause(!isPause);
                handlePressOutside();
              }}
              width={80}
              height={80}
              borderRadius={40}
            />
          </View>
        )}
        <View className='absolute bottom-[33px] left-[0px] bg-transparent w-full px-6 flex-col'>
          <View>
            <View className='flex-row items-center'>
              <TouchableOpacity
                className='flex-row items-center mr-[10px]'
                onPress={() => {
                  handleRedirectToProfileUser(user?.user_id as string);
                  handlePressOutside();
                }}>
                <UserAvatar
                  category={'GRAY'}
                  className='w-10 h-10'
                  source={{ uri: user?.profile_photo }}
                />
                <Text className='font-normal text-[14px] text-center text-lm-primary ml-[10px]'>
                  {user?.nickname}
                </Text>
              </TouchableOpacity>
            </View>
            <ReelsTagText
              caption={reel.caption}
              customHandle={handlePressOutside}
            />
            {((reel.people && reel.people.length !== 0) || reel.location) && (
              <ScrollView
                horizontal
                className='mt-[10px] mr-[75px]'
                showsHorizontalScrollIndicator={false}>
                {reel.people && reel.people.length !== 0 && (
                  <TouchableOpacity
                    className='flex-row items-center py-2 px-3 rounded-3xl border border-gray-2 bg-[#3d3b3a]'
                    onPress={handleOpenTaggedSheet}>
                    <PersonReelsIcon />
                    <Text className='font-inter font-normal text-[12px] text-lm-primary ml-[6px]'>
                      {reel.people.length} people
                    </Text>
                  </TouchableOpacity>
                )}
                {reel.location && (
                  <TouchableOpacity
                    className={`${
                      reel.people && reel.people.length !== 0 && 'ml-[10px]'
                    } flex-row items-center py-2 px-3 rounded-3xl border border-gray-2 bg-[#3d3b3a]`}
                    onPress={handleRedirectToLocation}>
                    <MarkerReelsIcon />
                    <Text className='font-inter font-normal text-[12px] text-lm-primary ml-[6px]'>
                      {reel.location.name}, {reel.location.address.city}
                    </Text>
                  </TouchableOpacity>
                )}
              </ScrollView>
            )}
          </View>
        </View>
        <View className='absolute bottom-[33px] right-6'>
          <TouchableOpacity
            className='flex-col items-center'
            onPress={() => {
              handlePressOutside();
            }}>
            <HeartReelsIcon />
            <Text className='font-medium text-[13px] font-inter text-lm-primary mt-[5px]'>
              0
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            className='flex-col items-center my-[20px]'
            onPress={() => {
              handlePressOutside();
            }}>
            <ChatReelsIcon />
            <Text className='font-medium text-[13px] font-inter text-lm-primary mt-[5px]'>
              0
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            className='flex-col items-center'
            onPress={() => {
              handlePressOutside();
            }}>
            <ShareReelsIcon />
            <Text className='font-medium text-[13px] font-inter text-lm-primary mt-[5px]'>
              0
            </Text>
          </TouchableOpacity>
          <IconButton className='mt-[40px]'>
            <PointsIcon color='white' />
          </IconButton>
        </View>
      </View>
    );
  }

  function renderStickers() {
    if (!reel?.content.stickers) return null;

    return reel?.content.stickers.map((sticker, index) => {
      const panResponder = PanResponder.create({
        onStartShouldSetPanResponder: () => true
      });

      return (
        <View
          key={index}
          {...panResponder.panHandlers}
          style={{
            position: 'absolute',
            left: `${sticker.x}%`,
            top: `${sticker.y}%`,
            width: sticker.width,
            height: sticker.height,
            zIndex: 1
          }}>
          <FastImage
            style={{ width: '100%', height: '100%' }}
            source={{ uri: sticker.url }}
            resizeMode={FastImage.resizeMode.cover}
          />
        </View>
      );
    });
  }

  const handleOpenTaggedSheet = useCallback(() => {
    taggedSheetRef.current?.present();
  }, []);

  // #556 Added stopping music when the application is minimized
  useEffect(() => {
    if (reel) {
      lastActiveItemRef.current = reel;
    }
  }, [reel]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextAppState => {
      if (
        appState.current.match(/active/) &&
        nextAppState.match(/inactive|background/)
      ) {
        setIsAppActive(false);
        if (musicPlayer) {
          musicPlayer.getCurrentTime(currentTime => {
            console.log('Saving music position:', currentTime);
            musicPositionRef.current = currentTime;
            setMusicPosition(currentTime);
            musicPlayer.stop();
            musicPlayer.release();
            setMusicPlayer(null);
            setShouldPlayMusic(true);
          });
        }
      } else if (
        appState.current.match(/inactive|background/) &&
        nextAppState === 'active'
      ) {
        console.log(
          'App became active, saved position:',
          musicPositionRef.current
        );
        setIsAppActive(true);
      }
      appState.current = nextAppState;
    });

    return () => {
      subscription.remove();
      if (musicPlayer) {
        try {
          musicPlayer.stop();
          musicPlayer.release();
        } catch (error) {
          console.error('Error during cleanup:', error);
        }
        setMusicPlayer(null);
      }
    };
  }, [musicPlayer]);

  useEffect(() => {
    if (!isScreenFocused || !isAppActive) return;

    if (musicPlayer) {
      musicPlayer.stop();
      musicPlayer.release();
      setMusicPlayer(null);
    }

    if (!reel || !reel.music || (!shouldPlayMusic && !isAppActive)) {
      return;
    }

    const music = reel.music;
    if (!music?.uri) {
      return;
    }

    const newMusic = new Sound(music.uri, '', error => {
      if (error) {
        console.error('Error loading music:', error);
        return;
      }

      if (music.volume) {
        newMusic.setVolume(music.volume);
      }

      let startPosition = 0;

      if (shouldPlayMusic && musicPositionRef.current > 0) {
        console.log('Using saved position:', musicPositionRef.current);
        startPosition = musicPositionRef.current;
      } else if (music.startTime) {
        startPosition =
          typeof music.startTime === 'string'
            ? parseFloat(music.startTime)
            : music.startTime;
        console.log('Using start_time:', startPosition);
      }

      console.log('Setting initial position to:', startPosition);
      newMusic.setCurrentTime(startPosition);
      newMusic.setNumberOfLoops(-1);

      setTimeout(() => {
        newMusic.getCurrentTime(actualPosition => {
          console.log('Actual position before play:', actualPosition);
          newMusic.play(success => {
            if (!success) {
              console.error('Error playing music');
            } else {
              console.log(
                'Music started playing from position:',
                actualPosition
              );
              setWasPlaying(true);
              setShouldPlayMusic(false);
            }
          });
        });
      }, 200);

      const checkPlayback = () => {
        newMusic.getCurrentTime(currentTime => {
          const duration = newMusic.getDuration();
          setMusicPosition(currentTime);

          if (
            music.endTime &&
            currentTime >= parseFloat(music.endTime.toString())
          ) {
            const resetPosition = music.startTime
              ? typeof music.startTime === 'string'
                ? parseFloat(music.startTime)
                : music.startTime
              : 0;
            newMusic.setCurrentTime(resetPosition);
            setMusicPosition(resetPosition);
          } else if (currentTime >= duration - 0.1) {
            const resetPosition = music.startTime
              ? typeof music.startTime === 'string'
                ? parseFloat(music.startTime)
                : music.startTime
              : 0;
            newMusic.setCurrentTime(resetPosition);
            setMusicPosition(resetPosition);
          }
        });
      };

      const interval = setInterval(checkPlayback, 100);
      setMusicPlayer(newMusic);

      return () => {
        clearInterval(interval);
      };
    });

    return () => {
      if (newMusic) {
        try {
          newMusic.stop();
          newMusic.release();
        } catch (error) {
          console.error('Error cleaning up music:', error);
        }
      }
    };
  }, [reel, isScreenFocused, isAppActive, shouldPlayMusic]);

  useFocusEffect(
    useCallback(() => {
      const onFocus = () => {
        setIsScreenFocused(true);
      };

      const onBlur = () => {
        setIsScreenFocused(false);
        if (musicPlayer) {
          try {
            musicPlayer.getCurrentTime(currentTime => {
              console.log('Cleaning up music, current position:', currentTime);
              musicPositionRef.current = currentTime;
              setMusicPosition(currentTime);
              setWasPlaying(musicPlayer.isPlaying());
            });
            musicPlayer.stop();
            musicPlayer.release();
          } catch (error) {
            console.error('Error during blur cleanup:', error);
          } finally {
            setMusicPlayer(null);
          }
        }
      };

      const unsubscribe = navigation.addListener('focus', onFocus);
      const unsubscribeBlur = navigation.addListener('blur', onBlur);

      onFocus();

      return () => {
        unsubscribe();
        unsubscribeBlur();
        if (musicPlayer) {
          try {
            musicPlayer.stop();
            musicPlayer.release();
          } catch (error) {
            console.error('Error during cleanup:', error);
          }
          setMusicPlayer(null);
        }
      };
    }, [musicPlayer, navigation])
  );

  function renderTexts() {
    if (!reel?.content.texts) return null;
    console.log('texts: ' + JSON.stringify(reel?.content.texts, null, 2));
    return reel?.content.texts.map((text, index) => {
      const panResponder = PanResponder.create({
        onStartShouldSetPanResponder: () => true
      });

      return (
        <Text
          key={index}
          {...panResponder.panHandlers}
          style={{
            left: `${text.x}%`,
            top: `${text.y}%`,
            color: text.color,
            backgroundColor: text.bg,
            borderRadius: 8,
            overflow: 'hidden',
            fontSize: text.size,
            fontFamily: text.font_family
          }}
          className='font-inter font-medium text-lm-primary absolute z-10  p-2'>
          {text.text}
        </Text>
      );
    });
  }

  return (
    <SafeAreaView className='flex-1' edges={[]}>
      {renderItem()}
      {renderStickers()}
      {renderTexts()}
      <View
        className={`z-50 absolute ${
          IS_IOS ? 'top-0' : 'top-1'
        } left-0 w-full bg-transparent`}>
        <SafeAreaView
          edges={['left', 'right', 'top']}
          className='flex-1 z-50 mx-[26px] mt-2'>
          <View className='flex-row items-center justify-between'>
            {/* Back + title (preview only, does NOT affect main Reels/MyReels) */}
            <View className='flex-row items-center'>
              <IconButton
                onPress={() => {
                  navigation.goBack();
                }}>
                <ArrowDownIcon
                  width={24}
                  height={24}
                  color='white'
                  style={{ transform: [{ rotate: '90deg' }] }}
                />
              </IconButton>
              <TouchableOpacity
                className='flex-row items-center ml-2'
                onPress={() => {
                  setIsVisibleSort(!isVisibleSort);
                  isVisibleMenu && setIsVisibleMenu(false);
                }}>
                <Text className='font-semibold text-[20px] font-inter text-lm-primary mr-[10px]'>
                  {formatSortReelsType(activeSort.title)}
                </Text>
                <ArrowDownIcon color='rgba(255, 255, 255, 0.6)' />
              </TouchableOpacity>
            </View>

            {/* Right-side menu (unchanged) */}
            <IconButton
              onPress={() => {
                handlePressOutside();
              }}>
              <PlusIcon width={16} height={16} />
            </IconButton>
          </View>
        </SafeAreaView>
      </View>
      {isVisibleMenu && (
        <View className='absolute w-[264px] right-[69px] bottom-[24px]'>
          <SafeAreaView
            edges={['left', 'right', 'top']}
            className='flex-1 z-50'>
            <ReelsDropDown data={menuTypes} />
          </SafeAreaView>
        </View>
      )}
      <View
        className='absolute top-0 left-0 w-full h-full justify-end -z-50'
        onLayout={event => {
          const { height } = event.nativeEvent.layout;
          setHeight(height);
        }}
      />
      <TaggedPeople
        sheetRef={taggedSheetRef}
        data={reel.people ? reel.people : ([] as any)}
      />
    </SafeAreaView>
  );
}

export default PreviewPublishReelsScreen;
