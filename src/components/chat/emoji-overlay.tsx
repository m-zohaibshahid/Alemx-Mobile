import React, {
  useRef,
  Dispatch,
  useState,
  useEffect,
  useCallback,
  SetStateAction
} from 'react';
import {
  Text,
  View,
  Animated,
  Easing,
  FlatList,
  Keyboard,
  Pressable,
  TouchableOpacity,
  useWindowDimensions,
  StyleSheet
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Route, TabView, NavigationState } from 'react-native-tab-view';
import Graphemer from 'graphemer';
import { mapValues } from 'lodash-es/object';
import { groupBy, orderBy } from 'lodash-es/collection';

import {
  filteredEmojis,
  charFromEmojiObj,
  DEFAULT_EMOJI_SIZE
} from 'lib/utils/emoji';
import { COLORS } from 'lib/colors';
import IconButton from 'components/icon-button';
import Caption from 'components/typography/caption';
import StickerOverlay from '../sticker-pack/sticker-overlay';
import CloseIcon from 'assets/svgs/close.svg';
import BackSpaceIcon from 'assets/svgs/backspace.svg';

const groupedAndSorted = groupBy(
  orderBy(filteredEmojis, 'sort_order'),
  'category'
);
const emojisByCategory = mapValues(groupedAndSorted, group =>
  group.map(charFromEmojiObj)
);

const emojiCategoriesTabs = Object.entries(emojisByCategory).map(
  ([key, value]) => ({
    tabLabel: value[0],
    category: key
  })
);

type TabBarCustomProps = {
  navigationState: NavigationState<Route>;
  setIndex: Dispatch<SetStateAction<number>>;
  state: string;
  setState: Dispatch<SetStateAction<string>>;
};

interface EmojiOverlayProps {
  state: string;
  setState: (value: string) => void;
  visible: boolean;
  onClose: () => void;
  onSelect: (value: string) => void;
  image?: string;
  nickName?: string;
  userId?: string;
  isComments?: boolean;
}

function TabBarCustom({
  state,
  setState,
  setIndex,
  navigationState,
}: TabBarCustomProps) {
  const splitter = new Graphemer();

  function handleBackspacePress() {
    const splittedString = splitter.splitGraphemes(state);
    const slicedString = splittedString.slice(0, -1);
    setState(slicedString.join(''));
  }

  return (
    <View className='flex-row h-[50px] justify-around border-b border-b-brdr-primary-lm'>
      {navigationState.routes.map((route, index: number) => {
        const isActive = index === navigationState.index;

        return (
          <Pressable
            key={route.title}
            onPress={() => setIndex(index)}
            className={`items-center justify-center pb-1 ${
              isActive && 'border-b border-b-light-blue'
            }`}>
            <Text style={{ fontSize: 18, color: 'black', fontWeight: 'bold' }}>
              {route.title}
            </Text>
          </Pressable>
        );
      })}
      <View className='items-center justify-center mr-1'>
        <IconButton onPress={handleBackspacePress}>
          <BackSpaceIcon />
        </IconButton>
      </View>
    </View>
  );
}

const EmojiCategory = ({ category, onSelect }: { category: string; onSelect: (emoji: string) => void }) => {
  const emojis = emojisByCategory[category];

  const style = {
    fontSize: DEFAULT_EMOJI_SIZE - 4,
    color: 'black',
    textAlign: 'center',
    padding: 5
  } as const;

  const renderEmoji = ({ item }: { item: string }) => {
    return (
      <Pressable style={{ width: '11.2%' }} onPress={() => onSelect(item)}>
        <Text style={style}>{item}</Text>
      </Pressable>
    );
  };

  return (
    <FlatList
      data={emojis}
      renderItem={renderEmoji}
      keyExtractor={(_, index) => index.toString()}
      numColumns={9}
      showsVerticalScrollIndicator={false}
      removeClippedSubviews
      initialNumToRender={50}
      maxToRenderPerBatch={80}
      windowSize={5}
      scrollEventThrottle={16}
    />
  );
};

const EmojiOverlay = ({
  state,
  setState,
  onClose,
  visible,
  onSelect,
  image,
  nickName,
  userId,
  isComments = false,
  isInline = false
}: EmojiOverlayProps) => {
  const layout = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const overlayHeight = layout.height * 0.40;
  const translateY = useRef(new Animated.Value(overlayHeight)).current;

  const [index, setIndex] = useState(0);
  const [selectedTab, setSelectedTab] = useState<'emoji' | 'sticker'>('emoji');

  const [routes] = useState(
    emojiCategoriesTabs.map(tab => ({
      key: tab.category,
      title: tab.tabLabel
    }))
  );

  useEffect(() => {
    if (visible) {
      Animated.timing(translateY, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic) // Smooth easing for slide up
      }).start();
    } else {
      Animated.timing(translateY, {
        toValue: overlayHeight,
        duration: 300,
        useNativeDriver: true,
        easing: Easing.in(Easing.cubic) // Smooth easing for slide down
      }).start();
    }
  }, [visible, overlayHeight, translateY]);

  const renderScene = useCallback(
    ({ route }) => {
      if (route.key === emojiCategoriesTabs[index].category) {
        const { category } = emojiCategoriesTabs.find(
          tab => tab.category === route.key
        );
        return <EmojiCategory category={category} onSelect={onSelect} />;
      }
      return null;
    },
    [index, onSelect]
  );

  const renderTabBar = useCallback(
    props => (
      <TabBarCustom
        setIndex={setIndex}
        setState={setState}
        state={state}
        {...props}
      />
    ),
    [setIndex, setState, state]
  );

  useEffect(() => {
    const subscription = Keyboard.addListener('keyboardDidShow', onClose);
    return () => {
      subscription.remove();
    };
  }, [onClose]);

  if (!visible) {
    return <></>;
  }

  return (
    <Animated.View
      style={[
        !isInline && StyleSheet.absoluteFillObject,
        !isInline && { justifyContent: 'flex-end' },
        {
          backgroundColor: 'transparent',
          zIndex: 1000,
        }
      ]}
      pointerEvents={visible ? 'box-none' : 'none'}>
      <Animated.View
        style={{
          backgroundColor: COLORS.secondaryBg,
          height: overlayHeight + insets.bottom,
          paddingBottom: insets.bottom,
          transform: [{ translateY }]
        }}>
        <View className='flex-row items-center justify-between mx-3 my-2'>
          <View className='flex-1 flex-row'>
            <TouchableOpacity
              className={`py-2 px-3 rounded-md mr-3 bg-[#2F324B] ${
                selectedTab === 'emoji' ? 'opacity-100' : 'opacity-40'
              }`}
              disabled={selectedTab === 'emoji'}
              onPress={() => setSelectedTab('emoji')}>
              <Caption className='text-white'>Emoji</Caption>
            </TouchableOpacity>
            <TouchableOpacity
              className={`py-2 px-3 rounded-md bg-[#2F324B] ${
                selectedTab === 'sticker' ? 'opacity-100' : 'opacity-40'
              }`}
              disabled={selectedTab === 'sticker'}
              onPress={() => setSelectedTab('sticker')}>
              <Caption className='text-white'>Stickers</Caption>
            </TouchableOpacity>
          </View>
          <IconButton onPress={onClose}>
            <CloseIcon />
          </IconButton>
        </View>
        {selectedTab === 'emoji' && (
          <TabView
            keyExtractor={( index) => index.toString()}
            renderTabBar={renderTabBar}
            navigationState={{ index, routes }}
            onIndexChange={setIndex}
            renderScene={renderScene}
            initialLayout={{ width: layout.width }}
          />
        )}
        {selectedTab === 'sticker' && (
          isComments ? (
            <View style={styles.comingSoonContainer}>
              <Text style={styles.comingSoonText}>Coming Soon</Text>
            </View>
          ) : (
            <StickerOverlay
              onSelect={onSelect}
              image={image}
              nickName={nickName}
              userId={userId}
              isComments={isComments}
            />
          )
        )}
      </Animated.View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  comingSoonContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  comingSoonText: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.white,
  },
});

export default EmojiOverlay;
