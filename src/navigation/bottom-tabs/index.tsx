import React, { memo, useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSelector } from 'react-redux';
import TabBarActionButton from 'components/tab-bar-action-button';

import { COLORS } from 'lib/colors';
import HomeStack from 'navigation/stacks/home';
import { IS_IOS } from 'lib/constants/platform';

import ReelsStack from 'navigation/stacks/reels';
import ChatsStack from 'navigation/stacks/chats';
import { navigationRef } from 'lib/utils/navigation';
import {
  showTabBarOnChats,
  showTabBarOnWallet,
  showTabBarOnReels
} from 'lib/utils/bottom-tabs';
import useDeeplinkStore from 'store/deeplink';
import type { RootState } from 'store/redux/reelDataSlice';

import type { BottomTabsParamList } from 'types/navigation';

import HomeIcon from 'assets/svgs/home.svg';
import ChatIcon from 'assets/svgs/chat.svg';
import WalletIcon from 'assets/svgs/wallet.svg';
import { WalletNavigator } from 'wallet/navigation/WalletNavigator';
import ReelsIcon from 'assets/svgs/reels.svg';

const Tab = createBottomTabNavigator<BottomTabsParamList>();

// Memoized tab icons to prevent re-renders
const MemoizedHomeIcon = memo(({ focused }: { focused: boolean }) => (
  <View className='justify-center items-center'>
    <HomeIcon color={focused ? 'white' : '#FFFFFF80'} />
  </View>
));

const MemoizedWalletIcon = memo(({ focused }: { focused: boolean }) => (
  <View className='justify-center items-center'>
    <WalletIcon color={focused ? 'white' : '#FFFFFF80'} />
  </View>
));

const MemoizedReelsIcon = memo(({ focused }: { focused: boolean }) => (
  <View className='justify-center items-center'>
    <ReelsIcon color={focused ? 'white' : '#FFFFFF80'} />
  </View>
));

const MemoizedChatIcon = memo(({ focused, hasUnread }: { focused: boolean; hasUnread: boolean }) => (
  <View className='justify-center items-center' style={{ position: 'relative', width: 24, height: 24 }}>
    <ChatIcon color={focused ? 'white' : '#FFFFFF80'} />
    {hasUnread && (
      <View style={styles.unreadDot} />
    )}
  </View>
));

function BottomTabs() {
  const { bottom } = useSafeAreaInsets();
  const pendingDeeplink = useDeeplinkStore(state => state.pendingDeeplink);

  const chats = useSelector((state: RootState) => state.chat.chats);

  const hasUnreadMessages = useMemo(() => {
    if (!chats || Object.keys(chats).length === 0) return false;
    return Object.values(chats).some(chat => (chat.unreadCount || 0) > 0);
  }, [chats]);

  // Memoize screen options to prevent recalculation on every render
  const screenOptions = useMemo(() => ({
    tabBarStyle: {
      backgroundColor: COLORS.primaryBg,
      borderTopColor: IS_IOS ? COLORS.primaryBg : COLORS.brdrPrimaryDm,
      borderTopWidth: IS_IOS ? 0 : 1,
      height: bottom + 60,
      paddingTop: 10,
      shadowColor: COLORS.gray50,
      shadowOpacity: 0.1,
      shadowRadius: 0.1,
      elevation: 5
    },
    tabBarActiveTintColor: COLORS.lightBlue,
    tabBarInactiveTintColor: COLORS.txtDmPrimary,
    tabBarAllowFontScaling: false,
    tabBarHideOnKeyboard: false,
    tabBarLabelStyle: {
      fontSize: 12,
      fontFamily: 'Inter-Medium'
    },
    // Keep screens mounted after first visit for instant tab switching
    lazy: true,
    // Don't unmount screens when switching tabs - keeps them in memory for fast switching
    unmountOnBlur: false,
    // Freeze inactive screens to prevent unnecessary re-renders
    freezeOnBlur: true
  }), [bottom]);

  return (
    <>
      <Tab.Navigator
        screenOptions={screenOptions}
        initialRouteName='HomeStack'>
        <Tab.Screen
          name='HomeStack'
          component={HomeStack}
          options={{
            tabBarIcon: ({ focused }) => <MemoizedHomeIcon focused={focused} />,
            tabBarLabel: () => null,
            headerShown: false
          }}
        />

        <Tab.Screen
          name='WalletStack'
          component={WalletNavigator}
          options={({ route }) => ({
            tabBarIcon: ({ focused }) => <MemoizedWalletIcon focused={focused} />,
            tabBarLabel: () => null,
            headerShown: false,
            ...showTabBarOnWallet(route)
          })}
        />
        <Tab.Screen
          name='ActionButton'
          options={{
            tabBarButton: props => (
              <View {...props}>
                <TabBarActionButton />
              </View>
            )
          }}>
          {() => null}
        </Tab.Screen>
        <Tab.Screen
          name='ReelsStack'
          component={ReelsStack}
          options={({ route }) => ({
            tabBarIcon: ({ focused }) => <MemoizedReelsIcon focused={focused} />,
            tabBarLabel: () => null,
            headerShown: false,
            ...showTabBarOnReels(route)
          })}
          listeners={{
            tabPress: e => {
              e.preventDefault();

              try {
                // Check if we're currently on ReelView (from deeplink)
                const currentRoute = navigationRef.current?.getCurrentRoute();
                const isOnReelView =
                  currentRoute?.name === 'ReelView' ||
                  (currentRoute?.params as any)?.screen === 'ReelView';

                // Check if we're on Reels screen with deeplink parameters
                const isOnReelsWithDeeplink =
                  currentRoute?.name === 'Reels' &&
                  ((currentRoute?.params as any)?.addReelAtTop ||
                    (currentRoute?.params as any)?.fromDeeplink);

                // Only reset if we're not on ReelView, not on Reels with deeplink, and there's no pending deeplink
                if (
                  !isOnReelView &&
                  !isOnReelsWithDeeplink &&
                  !pendingDeeplink
                ) {
                  navigationRef.reset({
                    index: 0,
                    routes: [
                      {
                        name: 'ReelsStack',
                        params: {
                          screen: 'Reels'
                        }
                      }
                    ]
                  });
                }
              } catch (error) {
                console.error('Error in tabPress listener:', error);
                // Fallback: just navigate to Reels without reset
                try {
                  navigationRef.navigate('BottomTabs', {
                    screen: 'ReelsStack',
                    params: {
                      screen: 'Reels',
                      params: {}
                    }
                  });
                } catch (fallbackError) {
                  console.error(
                    'Fallback navigation also failed:',
                    fallbackError
                  );
                }
              }
            }
          }}
        />
        <Tab.Screen
          name='ChatsStack'
          component={ChatsStack}
          options={({ route }) => ({
            tabBarIcon: ({ focused }) => <MemoizedChatIcon focused={focused} hasUnread={hasUnreadMessages} />,
            tabBarLabel: () => null,
            headerShown: false,
            ...showTabBarOnChats(route)
          })}
          listeners={{
            tabPress: e => {
              e.preventDefault();

              navigationRef.reset({
                index: 0,
                routes: [
                  {
                    name: 'ChatsStack',
                    params: {
                      screen: 'Chats'
                    }
                  }
                ]
              });
            }
          }}
        />
      </Tab.Navigator>
    </>
  );
}

const styles = StyleSheet.create({
  unreadDot: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#FF3B30',
    borderWidth: 2,
    borderColor: COLORS.primaryBg,
  },
});

export default BottomTabs;
