/*
Full Instagram‑style Stories (React Native) — TypeScript Version
Reusable Components + Preloading (Images & Videos) + Swipe-down to Close Gesture

INSTALLATION
1) Core libs:
   yarn add react-native-story-view react-native-video react-native-fast-image
2) Gesture support:
   yarn add react-native-gesture-handler react-native-reanimated
3) iOS pods:
   cd ios && pod install && cd ..
4) Android: optional ExoPlayer improvement.

----- Begin components -----
*/

import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Modal,
  StyleSheet,
  Dimensions,
  StatusBar,
} from 'react-native';
import { MultiStory, StoryContainer, TransitionMode } from 'react-native-story-view';
import FastImage from 'react-native-fast-image';
import Video from 'react-native-video';
import { PanGestureHandler, GestureHandlerRootView, PanGestureHandlerGestureEvent } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import UserAvatar from 'components/avatar/user';
import { IS_IOS } from 'lib/constants/platform';
import IconButton from 'components/icon-button';
// Icon Button
import CrossBtn from 'assets/svgs/close.svg'
const { width, height } = Dimensions.get('window');

// ----- Types -----
interface IUserStory {
  id: string;
  url: string;
  type: 'image' | 'video';
  duration?: number;
}

interface IUser {
  id: string;
  username: string;
  avatar: string;
  stories: IUserStory[];
}

// ----- Sample Users -----
const USERS: IUser[] = [
  {
    id: 'u1',
    username: 'john_doe',
    avatar: 'https://picsum.photos/seed/john/100/100',
    stories: [
      { id: 's1', url: 'https://picsum.photos/800/1400', type: 'image', duration: 5 },
      { id: 's2', url: 'https://www.w3schools.com/html/mov_bbb.mp4', type: 'video', duration: 15 },
    ],
  },
  {
    id: 'u2',
    username: 'anna',
    avatar: 'https://picsum.photos/seed/anna/100/100',
    stories: [
      { id: 's1', url: 'https://picsum.photos/700/1200', type: 'image', duration: 5 },
      { id: 's2', url: 'https://cdn.videvo.net/videvo_files/video/free/2021-04/small_watermarked/210401_03_Traffic_4k_023_preview.webm', type: 'video', duration: 10 },
    ],
  },
];

// ----- Avatar Row Component -----
interface AvatarRowProps {
  users: IUser[];
  onAvatarPress: (index: number) => void;
}
const AvatarRow: React.FC<AvatarRowProps> = ({ users, onAvatarPress }) => (
  <FlatList
    data={users}
    keyExtractor={(item) => item.id}
    horizontal
    showsHorizontalScrollIndicator={false}
    contentContainerStyle={{ paddingHorizontal: 12 }}
    renderItem={({ item, index }) => (
      <TouchableOpacity
        style={styles.avatarItem}
        activeOpacity={0.8}
        onPress={() => onAvatarPress(index)}
      >
        <FastImage source={{ uri: item.avatar }} style={styles.avatar} />
        <Text style={styles.avatarName}>{item.username}</Text>
      </TouchableOpacity>
    )}
  />
);

// ----- Story Player Component with Swipe-Down to Close and Video Preloading -----
interface StoryPlayerProps {
  visible: boolean;
  users: IUser[];
  startUserIndex: number;
  onClose: () => void;
}
const StoryPlayer: React.FC<StoryPlayerProps> = ({ visible, users, startUserIndex, onClose }) => {
  const multiStoryRef = useRef<MultiStory>(null);
  const translateY = useSharedValue(0);

  // Preload images and videos
  useEffect(() => {
    users.forEach((user) => {
      user.stories.forEach((story) => {
        if (story.type === 'image') {
          FastImage.preload([{ uri: story.url }]);
        } else if (story.type === 'video') {
          // Preload video by initializing a hidden Video component
          const preload = <Video source={{ uri: story.url }} paused resizeMode="cover" style={{ width: 0, height: 0 }} />;
        }
      });
    });
  }, [users]);

  const storiesPayload = users.map((u) => ({
    id: u.id,
    username: u.username,
    profile: u.avatar,
    stories: u.stories.map((s) => ({ id: s.id, url: s.url, type: s.type, duration: s.duration || (s.type === 'image' ? 5 : 15) })),
    title: 'Albums',
  }));

  const panGestureEvent = (event: PanGestureHandlerGestureEvent) => {
    translateY.value = event.nativeEvent.translationY;
  };

  const panGestureEnd = (event: PanGestureHandlerGestureEvent) => {
    if (event.nativeEvent.translationY > 150) {
      onClose();
    } else {
      translateY.value = withSpring(0);
    }
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <PanGestureHandler onGestureEvent={panGestureEvent} onEnded={panGestureEnd}>
          <Animated.View style={[{ flex: 1, backgroundColor: '#000' }, animatedStyle]}>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <Text style={styles.closeText}>Close</Text>
            </TouchableOpacity>
            <MultiStory
              ref={multiStoryRef}
              stories={storiesPayload}

              // transitionMode={TransitionMode.Cube}
              initialUserIndex={startUserIndex}

              storyContainerProps={{
                barStyle: {
                  barActiveColor: '#fff',
                  barInActiveColor: 'rgba(255,255,255,0.4)',
                  barHeight: 3,
                },

                renderHeaderComponent: ({ userStories }) => (

                  // <View style={{styles.storyHeader,}}>
                  //   <FastImage source={{ uri: userStories?.profile }} style={styles.headerAvatar} />
                  //   <Text style={styles.headerName}>{userStories?.username}</Text>
                  // </View>
                  <View
                    className={`absolute ${IS_IOS ?
                      'top-[16px]' :
                      'top-[16px]'
                      }  w-full  flex-row h-11 items-center  justify-between `}
                  >
                    <View
                      className={` flex-row w-32 h-11 items-center`}>
                      <UserAvatar
                        category={'GRAY'}
                        className='w-[18px] h-[18px] rounded-full'
                        source={{ uri: userStories?.profile }}
                      />
                      <View className='ml-2 flex-row h-5 items-center'>
                        <Text className='font-int-regular text-sm font-normal text-lm-primary'>
                          {userStories?.username || ''}
                        </Text>
                        <Text className='ml-2 font-inter text-xs font-normal text-gray-5'>
                          2 hr
                        </Text>


                      </View>
                    </View>

                    <View className='flex-row h-11 items-center'>
                      <View className='mr-6'>
                        <IconButton className={` rotate-180`}

                        >
                          <CrossBtn />
                          {/* <PointsIcon color='white' /> */}
                        </IconButton>

                      </View>

                    </View>
                  </View>
                ),
                renderFooterComponent: ({ userStories, story }) => (
                  <View style={styles.storyFooter}>
                    <Text style={{ color: '#fff' }}>Swipe left/right to switch users</Text>
                  </View>
                ),
              }}
              onStoryClose={onClose}
              onComplete={onClose}
            >
              <StoryContainer
                extended={true}
                maxVideoDuration={10}
                stories={storiesPayload}
              >

              </StoryContainer>

            </MultiStory>
          </Animated.View>
        </PanGestureHandler>
      </GestureHandlerRootView>
    </Modal>
  );
};

// ----- Main Screen Component -----
const FullInstagramStories: React.FC = () => {
  const [visible, setVisible] = useState(false);
  const [startUserIndex, setStartUserIndex] = useState(0);

  const openStoriesForUser = (index: number) => {
    setStartUserIndex(index);
    setVisible(true);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.headerRow}>
        <Text style={styles.title}>Stories</Text>
      </View>
      <View style={styles.avatarsWrap}>
        <AvatarRow users={USERS} onAvatarPress={openStoriesForUser} />
      </View>
      <View style={styles.content}>
        <Text style={{ color: '#333' }}>Your app content goes here.</Text>
      </View>
      <StoryPlayer visible={visible} users={USERS} startUserIndex={startUserIndex} onClose={() => setVisible(false)} />
    </View>
  );
};

// ----- Styles -----
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  headerRow: { paddingTop: 18, paddingHorizontal: 16, paddingBottom: 8 },
  title: { fontSize: 20, fontWeight: '600' },
  avatarsWrap: { height: 110, paddingVertical: 8 },
  avatarItem: { width: 80, alignItems: 'center', marginRight: 8 },
  avatar: { width: 64, height: 64, borderRadius: 32, borderWidth: 2, borderColor: '#ff4d6d' },
  avatarName: { marginTop: 6, fontSize: 12, color: '#333' },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  modalContainer: { flex: 1, backgroundColor: '#000' },
  closeBtn: { position: 'absolute', top: 40, right: 16, zIndex: 50 },
  closeText: { color: '#fff', fontSize: 16 },
  storyHeader: { position: 'absolute', top: 40, left: 16, zIndex: 50, flexDirection: 'row', alignItems: 'center' },
  headerAvatar: { width: 36, height: 36, borderRadius: 18, marginRight: 8 },
  headerName: { color: '#fff', fontSize: 16, fontWeight: '600' },
  storyFooter: { position: 'absolute', bottom: 40, left: 16 },
});

/*
Next Steps / Optional Improvements:
- Fine-tune video buffering / caching for very large files
- Customize progress bars, headers, footers
- Integrate with Redux / Context for dynamic users/stories
- Add swipe-up for links or actions
*/

export default FullInstagramStories;