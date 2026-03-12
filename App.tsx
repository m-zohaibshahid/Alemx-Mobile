import './global.css'
import 'react-native-reanimated';
import 'react-native-gesture-handler';
import './src/utils/BackHandlerPatch'; // Fix BackHandler compatibility issue

import React, { useEffect, useState, useRef } from 'react';
import {
  StatusBar,
  ActivityIndicator,
  View,
  AppState,
  Linking,
  LogBox,
  Platform,
} from 'react-native';
import { Provider } from 'react-redux';
import BootSplash from 'react-native-bootsplash';
import { enableFreeze } from 'react-native-screens';
import NetInfo from '@react-native-community/netinfo';
import { QueryClientProvider } from '@tanstack/react-query';
import { NavigationContainer } from '@react-navigation/native';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ApolloProvider } from '@apollo/client/react';
import { apolloClient } from "lib/utils/apolloClient"; // Make sure this is an ApolloClient instance
import useUser from '@store/user';
import useFieldLinkAuth from '@store/link';
import { COLORS } from 'lib/colors';
import { getAccessToken, clearUserCredentials } from 'lib/utils/user';
import store from '@store/redux/store';
import { setRecentlySentFilesFromStorage } from '@store/redux/chatSlice';
import { getRecentlySentFilesFromStorage } from 'lib/storage/recentlySentFilesStorage';
import useToggle from 'hooks/useToggle';
import OfflineBanner from 'components/offline/OfflineBanner';
import { APP_LINKING } from 'lib/linking';
import { chatWebSocket } from 'services/chat/websocket';
import { getAppVersion, getProfile } from 'services/user';
import ToastContainer from 'components/toast';
import RootContainer from 'navigation/container';
import { NAVIGATION_THEME } from 'lib/nav-theme';
import { secureStorage } from 'lib/storage/secure';
import { StorageConfig } from 'lib/config/storage';
import { fetchKycStatus } from '@app/wallet/utils/kycStatus';
import { queryClient } from 'lib/utils/query-client';
import { navigationRef } from 'lib/utils/navigation';
import crashlytics from '@react-native-firebase/crashlytics';
import { startMemoryMonitoring } from 'lib/utils/memory-monitor';

import {
  configureReanimatedLogger,
  ReanimatedLogLevel
} from 'react-native-reanimated';

import { AppToastProvider } from '@app/wallet/common/components/AppToast/AppToast';
import { AppModalProvider } from '@app/wallet/common/components';
import useDeeplinkStore from 'store/deeplink';
import { setupTrackPlayer } from 'services/trackPlayer';
import { checkAppVersion, enforceForceUpdate } from 'services/app-versiosn/versionService';
import CrossmintProviders from 'wallet/screens/Wallet/components/CrossMintProvider';
import { WalletSetup } from 'wallet/screens/WalletSetup';
import { checkInitialNotification, listenForegroundNotifications, listenForNotificationOpen, requestNotificationPermission, setupNotificationHandlers } from 'lib/utils/fcm-messaging';

configureReanimatedLogger({
  level: ReanimatedLogLevel.warn,
  strict: false
});

enableFreeze();

function App() {
  const setUser = useUser(state => state.setUser);
  const setFieldLinkAuth = useFieldLinkAuth(state => state.setFieldLinkAuth);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [versionChecked, setVersionChecked] = useState(false);

  const [isConnected, setIsConnected] = useState(true);
  const [navigationReady, toggleNavigationReady] = useToggle(false);
  console.log('versionChecked----------', versionChecked)
  const {
    pendingDeeplink,
    setPendingDeeplink,
    consumeDeeplink,
    isLoadingDeeplinkReel,
    setIsLoadingDeeplinkReel,
    setIsLoadingDeeplinkPost
  } = useDeeplinkStore();
  const [deeplinkLoading, setDeeplinkLoading] = useState(false);
  const lastHandledReelId = useRef<string | null>(null);
  const presenceDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const platform = Platform.OS === 'ios' ? 'ios' : 'android';

  LogBox.ignoreAllLogs();

  if (!__DEV__) {
    ErrorUtils.setGlobalHandler(error => {
      crashlytics().recordError(error);
    });
  }

  useEffect(() => {
    try {
      const data = getRecentlySentFilesFromStorage();
      if (data && typeof data === 'object' && Object.keys(data).length > 0) {
        store.dispatch(setRecentlySentFilesFromStorage(data));
      }
    } catch (e) {
      console.warn('[App] Failed to rehydrate recently sent files:', e);
    }
  }, []);

  // Start memory monitoring in development
  useEffect(() => {
    if (__DEV__) {
      const cleanup = startMemoryMonitoring();
      return cleanup;
    }
  }, []);
  // Ensure TrackPlayer is initialized once per component mount
  useEffect(() => {
    setupTrackPlayer()
  }, []);

 useEffect(() => {
    requestNotificationPermission();
    setupNotificationHandlers();
    checkInitialNotification();
    const unsubscribeOpen = listenForNotificationOpen();
    const unsubscribeForeground = listenForegroundNotifications();

    return () => {
      unsubscribeOpen();
      unsubscribeForeground();
    };
  }, []);

  // Load user profile in background (non-blocking for splash screen)
  useEffect(() => {
    const init = async () => {
      const accessToken = getAccessToken();

      if (accessToken) {
        try {
          const res = await getProfile();

          if (res.success && res.data) {
            setUser(res.data);

            try {
              await chatWebSocket.connect();
              chatWebSocket.updatePresence('online');
              console.log('✅ WebSocket connected and presence updated to online via WebSocket');
            } catch (wsError) {
              console.error('Error connecting WebSocket on app startup:', wsError);
            }

            try {
              await fetchKycStatus();
            } catch (kycError) {
              console.error(' Error checking KYC status on app startup:', kycError);
            }
          }
        } catch {
          clearUserCredentials();
        }
      }
      setLoadingProfile(false);
    };

    // Start loading profile but don't block splash screen
    init();
  }, []);

  const handleVersionCheck = async () => {
    try {
      const data = await checkAppVersion();

      if (!data) {
        setVersionChecked(true);
        return;
      }

      // FORCE UPDATE (block app)
      const blocked = enforceForceUpdate(data);
      if (blocked) {
        setVersionChecked(false);
        return;
      }

      setVersionChecked(true);
    } catch (e) {
      console.error('Version check error:', e);
      setVersionChecked(true);
    }
  };


  useEffect(() => {
    handleVersionCheck();
  }, []);

  // Hide splash screen as soon as navigation is ready (don't wait for profile)
  useEffect(() => {
    if (navigationReady && versionChecked) {
      BootSplash.hide({ fade: true });
    }
  }, [navigationReady, versionChecked]);

  useEffect(() => {
    const handleAppStateChange = (nextAppState: string) => {
      if (nextAppState === 'active') {
        handleVersionCheck(); // re-check version when app becomes active
      }
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    // Handle initial URL when app starts
    const handleInitialURL = async () => {
      try {
        const initialURL = await Linking.getInitialURL();
        console.log('Initial URL:', initialURL);

        if (initialURL) {
          handleURL(initialURL);
        }
      } catch (error) {
        console.error('Error getting initial URL:', error);
      }
    };

    // Handle URL when app is already running
    const handleURL = async (url: string) => {
      console.log('Handling URL_________:', url);

      // Handle OAuth URLs (login/register)
      if (
        url.startsWith('alemx://login/') ||
        url.startsWith('alemx://register/')
      ) {
        console.log('Found OAuth URL, setting fieldLinkAuth:', url);
        setFieldLinkAuth(url);
        return;
      }

      // Handle Reels universal link
      if (url.includes('alemx.app.link/reels/')) {
        const urlParts = url.split('/');
        const reelId = urlParts[urlParts.length - 1];

        if (
          reelId &&
          reelId !== 'reels' &&
          lastHandledReelId.current !== reelId
        ) {
          lastHandledReelId.current = reelId;
          // console.log('Found reel ID from URL:', reelId);
          setPendingDeeplink({ type: 'reel', reelId });
        }
      }

      // Handle alemx:// URLs
      if (url.startsWith('alemx://reels/')) {
        const urlParts = url.split('/');
        const reelId = urlParts[urlParts.length - 1];
        if (
          reelId &&
          reelId !== 'reels' &&
          lastHandledReelId.current !== reelId
        ) {
          lastHandledReelId.current = reelId;
          // console.log('Found reel ID from alemx:// URL:', reelId);
          setPendingDeeplink({ type: 'reel', reelId });
        }
      }
      // ✅ Handle Post universal link
      if (url.includes('alemx.app.link/post/')) {
        const urlParts = url.split('/');
        const postId = urlParts[urlParts.length - 1];

        if (postId) {
          setPendingDeeplink({ type: 'post', postId });
        }
      }

      // ✅ Handle Post custom scheme
      if (url.startsWith('alemx://post/')) {
        const urlParts = url.split('/');
        const postId = urlParts[urlParts.length - 1];

        if (postId) {
          setPendingDeeplink({ type: 'post', postId });
        }
      }

      if (url.includes('alemx.app.link/user/') || url.startsWith('alemx://user/')) {
        const parts = url.split('/').filter(Boolean);
        const userIdx = parts.findIndex((p: string) => p === 'user');
        const userId = userIdx >= 0 && parts[userIdx + 1] ? parts[userIdx + 1] : null;
        if (userId) {
          setPendingDeeplink({ type: 'profile', userId });
          return;
        }
      }
      if (url.includes('/users/qr-share/')) {
        const segments = url.split('/').filter(Boolean);
        const code = segments[segments.length - 1];
        if (code) {
          setPendingDeeplink({ type: 'profile', userId: code });
          return;
        }
      }
    
      const knownPaths = ['user', 'reels', 'post', 'posts', 'login', 'register', 'wallet', 'watchearn', 'messages'];
      if (url.includes('alemx.app.link/')) {
        const pathPart = url.split('alemx.app.link/')[1]?.split('?')[0] ?? '';
        const segments = pathPart.split('/').filter(Boolean);
        if (segments.length === 1 && segments[0] && !knownPaths.includes(segments[0])) {
          try {
            const { readReferralLink } = await import('services/user/read-referral-link');
            const { userId } = await readReferralLink(url);
            setPendingDeeplink({ type: 'profile', userId });
          } catch (e) {
            console.warn('[Deeplink] referral-link/read failed, using segment as id:', e);
            setPendingDeeplink({ type: 'profile', userId: segments[0] });
          }
          return;
        }
      }
    };

    // Set up URL listener
    const subscription = Linking.addEventListener('url', ({ url }) => {
      // console.log('URL event received:', url);
      handleURL(url);
    });

    const PRESENCE_DEBOUNCE_MS = 400;

    const handleAppStateChange = async (nextAppState: string) => {
      const accessToken = getAccessToken();
      if (accessToken) {
        if (nextAppState === 'active') {
          if (!chatWebSocket.isConnected()) {
            try {
              await chatWebSocket.connect();
            } catch (error) {
              console.error('Error reconnecting WebSocket:', error);
            }
          }
          if (presenceDebounceRef.current) clearTimeout(presenceDebounceRef.current);
          presenceDebounceRef.current = setTimeout(() => {
            presenceDebounceRef.current = null;
            chatWebSocket.updatePresence('online');
          }, PRESENCE_DEBOUNCE_MS);
        } else if (nextAppState === 'background' || nextAppState === 'inactive') {
          if (presenceDebounceRef.current) clearTimeout(presenceDebounceRef.current);
          presenceDebounceRef.current = setTimeout(() => {
            presenceDebounceRef.current = null;
            chatWebSocket.updatePresence('offline');
          }, PRESENCE_DEBOUNCE_MS);
        }
      }

      if (nextAppState === 'active') {
        // Check for latest URL when app becomes active
        setTimeout(async () => {
          try {
            const url = await Linking.getInitialURL();
            if (url) {
              // console.log('App became active, checking URL:', url);
              handleURL(url);
            }
          } catch (error) {
            console.error('Error checking URL on app state change:', error);
          }
        }, 400);
      }
    };

    const appStateSub = AppState.addEventListener(
      'change',
      handleAppStateChange
    );

    // Handle initial URL
    handleInitialURL();

    return () => {
      subscription.remove();
      appStateSub.remove();
      if (presenceDebounceRef.current) {
        clearTimeout(presenceDebounceRef.current);
        presenceDebounceRef.current = null;
      }
    };
  }, [setPendingDeeplink, lastHandledReelId, setFieldLinkAuth]);

  useEffect(() => {
    if (!pendingDeeplink || !navigationReady) return;

    // Reel deeplink handling
    if (pendingDeeplink.type === 'reel') {
      // console.log(
      //   'Navigation ready, processing pending deeplink for reel ID:',
      //   pendingDeeplink.reelId
      // );

      if (
        !pendingDeeplink.reelId ||
        typeof pendingDeeplink.reelId !== 'string'
      ) {
        console.error('Invalid reelId in deeplink:', pendingDeeplink.reelId);
        consumeDeeplink();
        return;
      }

      setDeeplinkLoading(true);
      setIsLoadingDeeplinkReel(true);

      setTimeout(() => {
        try {
          if (navigationRef.isReady() && navigationRef.current) {
            // console.log(
            //   'Navigating to reels with specific reel at top:',
            //   pendingDeeplink.reelId
            // );
            navigationRef.reset({
              index: 0,
              routes: [
                {
                  name: 'ReelViewRoot',
                  params: {
                    reelId: pendingDeeplink.reelId,
                    fromDeeplink: true
                  }
                }
              ]
            });
            consumeDeeplink();
          } else {
            console.warn('Navigation not ready yet for Reels');
            consumeDeeplink();
          }
        } catch (error) {
          console.error('Navigation error for Reels:', error);
          consumeDeeplink();
        } finally {
          setDeeplinkLoading(false);
        }
      }, 100);
    }

    // Post deeplink handling
    if (pendingDeeplink.type === 'post') {
      // console.log(
      //   'Navigation ready, navigating to PostDetail:',
      //   pendingDeeplink.postId
      // );

      if (
        !pendingDeeplink.postId ||
        typeof pendingDeeplink.postId !== 'string'
      ) {
        console.error('Invalid postId in deeplink:', pendingDeeplink.postId);
        consumeDeeplink();
        return;
      }

      setDeeplinkLoading(true);
      setIsLoadingDeeplinkPost(true);

      setTimeout(() => {
        try {
          if (navigationRef.isReady() && navigationRef.current) {
            navigationRef.navigate('Post', {
              postId: String(pendingDeeplink.postId ?? ''),
              fromDeeplink: true
            } as any);
            consumeDeeplink();
          } else {
            console.warn('Navigation not ready yet for PostDetail');
            consumeDeeplink();
          }
        } catch (error) {
          console.error('Navigation error for PostDetail:', error);
          consumeDeeplink();
        } finally {
          setDeeplinkLoading(false);
        }
      }, 100);
    }


    if (pendingDeeplink.type === 'profile') {
      const userId = pendingDeeplink.userId;
      if (!userId || typeof userId !== 'string') {
        console.error('Invalid userId in profile deeplink:', userId);
        consumeDeeplink();
        return;
      }
      setTimeout(() => {
        try {
          if (navigationRef.isReady() && navigationRef.current) {
            (navigationRef as any).navigate('PublicProfile', {
              screen: 'Profile',
              params: { id: userId },
            });
            consumeDeeplink();
          } else {
            consumeDeeplink();
          }
        } catch (error) {
          console.error('Navigation error for profile deeplink:', error);
          consumeDeeplink();
        }
      }, 100);
    }
  }, [
    pendingDeeplink,
    navigationReady,
    consumeDeeplink,
    setIsLoadingDeeplinkReel,
    setIsLoadingDeeplinkPost
  ]);

  useEffect(() => {
    const updateState = (state: any) => {
      console.log('[NetInfo] isConnected:', state.isConnected, 'isInternetReachable:', state.isInternetReachable);
      
      // logic: We are only "Offline" if isConnected is EXPLICITLY false.
      // If it's true, we are online. 
      // isInternetReachable can be slow to update, so we prioritize isConnected for immediate UI feedback.
      setIsConnected(state.isConnected === true);
    };

    // Subscribing to network state changes
    const unsubscribe = NetInfo.addEventListener(updateState);

    // Initial check on mount
    NetInfo.fetch().then(updateState);

    // Heartbeat: If we think we are offline, check every 3 seconds manually.
    // Some OS versions don't fire "online" events as reliably as "offline" events.
    const heartbeat = setInterval(() => {
      NetInfo.fetch().then(nextState => {
        if (nextState.isConnected !== isConnected) {
          updateState(nextState);
        }
      });
    }, 4000);

    return () => {
      unsubscribe();
      clearInterval(heartbeat);
    };
  }, [isConnected]); // Re-run effect when state changes to refresh interval logic

  // Shortcut for clean logic
  const isOnline = isConnected;

  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <ApolloProvider client={apolloClient}>
          <GestureHandlerRootView className='flex-1'>
            <SafeAreaProvider>
              <AppToastProvider>
                <AppModalProvider>
                  <CrossmintProviders>
                    <WalletSetup hasNetConnection={isConnected}>
                      <NavigationContainer
                        ref={navigationRef}
                        linking={APP_LINKING}
                        theme={NAVIGATION_THEME}
                        onReady={toggleNavigationReady}>
                        <BottomSheetModalProvider>
                          <StatusBar
                            backgroundColor={COLORS.primaryBg}
                            barStyle='light-content'
                          />
                          {(deeplinkLoading || isLoadingDeeplinkReel) && (
                            <>
                              <StatusBar
                                backgroundColor='black'
                                barStyle='light-content'
                              />
                              <View
                                style={{
                                  position: 'absolute',
                                  top: 0,
                                  left: 0,
                                  right: 0,
                                  bottom: 0,
                                  zIndex: 9999,
                                  backgroundColor: 'rgba(0,0,0,0.7)',
                                  alignItems: 'center',
                                  justifyContent: 'center'
                                }}>
                                <ActivityIndicator size='large' color='white' />
                              </View>
                            </>
                          )}
                          {/* Show loading indicator while checking for existing session */}
                          {loadingProfile && (
                            <View
                              style={{
                                flex: 1,
                                backgroundColor: COLORS.primaryBg,
                                alignItems: 'center',
                                justifyContent: 'center'
                              }}>
                              <ActivityIndicator size='large' color={COLORS.primary} />
                            </View>
                          )}
                          {/* Show RootContainer after profile check completes; Facebook-style: always show app, banner when offline */}
                          {!loadingProfile && (
                            <>
                              <RootContainer />
                              <OfflineBanner isVisible={!isConnected} />
                              <ToastContainer padding='px-4' />
                            </>
                          )}
                        </BottomSheetModalProvider>
                      </NavigationContainer>
                    </WalletSetup >
                  </CrossmintProviders >
                </AppModalProvider>
              </AppToastProvider>
            </SafeAreaProvider>
          </GestureHandlerRootView>
        </ApolloProvider>
      </QueryClientProvider>
    </Provider>
  );
}

export default App;
