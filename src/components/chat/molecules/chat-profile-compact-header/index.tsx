import React, { forwardRef } from 'react';
import { View } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, { type AnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import TextPrimary from 'components/typography/text-primary';
import TextSecondary from 'components/typography/text-secondary';
import IconButton from 'components/icon-button';
import ArrowLeftIcon from 'assets/svgs/back_white_arrow.svg';
import SearchIcon from 'assets/svgs/search.svg';

export interface ChatProfileCompactHeaderProps {
  displayName: string;
  statusText: string;
  onBack: () => void;
  onSearchPress: () => void;
  compactHeaderVisible: boolean;
  compactHeaderStyle: StyleProp<AnimatedStyle<ViewStyle>>;
  /** When false, the search icon is hidden (e.g. on Media tab). Default true. */
  showSearchIcon?: boolean;
}

export const ChatProfileCompactHeader = forwardRef<
  View | null,
  ChatProfileCompactHeaderProps
>(function ChatProfileCompactHeader(
  {
    displayName,
    statusText,
    onBack,
    onSearchPress,
    compactHeaderVisible,
    compactHeaderStyle,
    showSearchIcon = true,
  },
  ref
) {
  const insets = useSafeAreaInsets();

  return (
    <Animated.View
      pointerEvents={compactHeaderVisible ? 'box-none' : 'none'}
      style={[
        {
          position: 'absolute',
          left: 0,
          right: 0,
          top: 0,
          paddingTop: insets.top,
          zIndex: 10,
        },
        compactHeaderStyle,
      ]}
      className="px-4 pb-3 bg-[#131420] border-b border-brdr-primary-dm flex-row items-center"
    >
      <IconButton onPress={onBack}>
        <ArrowLeftIcon color="white" width={24} height={24} />
      </IconButton>
      <View className="flex-1 items-center justify-center mx-2 min-w-0">
        <TextPrimary numberOfLines={1} className="text-base font-semibold text-white text-center">
          {displayName}
        </TextPrimary>
        <TextSecondary numberOfLines={1} className="text-xs text-txt-dm-secondary mt-0.5 text-center">
          {statusText}
        </TextSecondary>
      </View>
      {showSearchIcon && (
        <View ref={ref} collapsable={false}>
          <IconButton onPress={onSearchPress}>
            <SearchIcon color="white" width={24} height={24} />
          </IconButton>
        </View>
      )}
    </Animated.View>
  );
});
