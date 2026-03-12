import { Linking } from 'react-native';
import messaging from '@react-native-firebase/messaging';
// import { handleResponse } from '@coinbase/wallet-mobile-sdk';
import { BASE_APP_URL_SCHEME, BASE_URL } from '@env';
import type { RootStackParamList } from 'types/navigation';
import type { LinkingOptions } from '@react-navigation/native';
import { navigationRef } from 'lib/utils/navigation';

export const APP_LINKS = {
  profile: 'user/',
  wallet: 'wallet/',
  watchAndEarn: 'watchearn/',
  messages: 'messages/',
  login: 'login/',
  register: 'register/',
  post: 'post/',
  reels: 'reels/'
} as const;

const APP_LINKING_CONFIG: LinkingOptions<RootStackParamList>['config'] = {
  screens: {
    PublicProfile: {
      screens: {
        Profile: {
          path: `${APP_LINKS.profile}:id/:refcode`
        }
      }
    },
    BottomTabs: {
      screens: {
        WalletStack: {
          path: APP_LINKS.wallet
        },
        ChatsStack: {
          screens: {
            Messages: {
              path: `${APP_LINKS.messages}:userId/:chatUser`
            }
          }
        },
        ReelsStack: {
          screens: {
            Reels: {
              path: APP_LINKS.reels
            },
            ReelView: {
              path: `${APP_LINKS.reels}:reelId`
            }
          }
        }
      }
    },
    WatchAndEarn: {
      path: APP_LINKS.watchAndEarn
    },
    AuthStack: {
      screens: {
        Login: {
          path: `${APP_LINKS.login}:userId/:tempSession`
        },
        SignUp: {
          path: `${APP_LINKS.register}:userId/:tempSession`
        }
      }
    },
    Post: {
      path: `${APP_LINKS.post}:postId`
    }
  }
};

export const APP_LINKING: LinkingOptions<RootStackParamList> = {
  prefixes: [
    'alemx://',
    'https://alemx.app.link',
    BASE_APP_URL_SCHEME,
    BASE_URL
  ],
  config: APP_LINKING_CONFIG,
  async getInitialURL() {
    console.log('getInitialURL called');
    const url = await Linking.getInitialURL();
    console.log('getInitialURL called, result:', url);

    if (url) {
      console.log('Initial URL:', url);
      console.log('Initial URL type:', typeof url);

      // Handle alemx.app.link URLs
      if (url.includes('alemx.app.link/reels/')) {
        console.log('Processing initial alemx.app.link reels URL');
        const urlParts = url.split('/');
        const reelId = urlParts[urlParts.length - 1];
        console.log('Initial reel ID from alemx.app.link:', reelId);

        if (reelId && reelId !== 'reels') {
          console.log('Will navigate to specific reel on app start:', reelId);
          return `alemx://reels/${reelId}`;
        } else {
          console.log('Will navigate to Reels list on app start');
          return 'alemx://reels';
        }
      }

      // Handle alemx.app.link post URLs (posts + comments)
      if (url.includes('alemx.app.link/posts/') || url.includes('alemx.app.link/post/')) {
        try {
          const parts = url.split('/').filter(Boolean);
          const postsIndex = parts.findIndex(
            (segment) => segment === 'posts' || segment === 'post'
          );

          if (postsIndex !== -1 && parts[postsIndex + 1]) {
            const postId = parts[postsIndex + 1];
            const commentIndex = parts.findIndex((segment) => segment === 'comment');
            const commentId =
              commentIndex !== -1 && parts[commentIndex + 1]
                ? parts[commentIndex + 1]
                : undefined;

            // Re-map to our internal alemx:// schema so the subscribe handler
            // can reliably navigate to the Post screen with correct params.
            if (commentId) {
              return `alemx://posts/${postId}/comment/${commentId}`;
            }
            return `alemx://posts/${postId}`;
          }
        } catch (error) {
          console.error('Error normalizing alemx.app.link post URL in getInitialURL:', error);
        }
      }

      // Handle profile QR / user deep links (alemx.app.link/user/xxx or alemx://user/xxx)
      if (url.includes('alemx.app.link/user/') || url.startsWith('alemx://user/')) {
        const parts = url.split('/').filter(Boolean);
        const userSegmentIndex = parts.findIndex((p: string) => p === 'user');
        const profileId = userSegmentIndex >= 0 && parts[userSegmentIndex + 1] ? parts[userSegmentIndex + 1] : null;
        if (profileId) {
          return url;
        }
      }
      // Handle API qr-share URL (redirect to app link so config can match)
      if (url.includes('/users/qr-share/')) {
        const segments = url.split('/').filter(Boolean);
        const code = segments[segments.length - 1];
        if (code) {
          return `https://alemx.app.link/user/${code}`;
        }
      }

      // Handle alemx:// URLs
      if (url.startsWith('alemx://reels/')) {
        console.log('Processing initial alemx:// reels URL');
        const urlParts = url.split('/');
        const reelId = urlParts[urlParts.length - 1];
        console.log('Initial reel ID from alemx://:', reelId);

        if (reelId && reelId !== 'reels') {
          console.log('Will navigate to specific reel on app start:', reelId);
        } else {
          console.log('Will navigate to Reels list on app start');
        }
      }

      return url;
    }

    const message = await messaging().getInitialNotification();
    console.log('Initial notification message:', message);
    if (message?.data?.url) {
      console.log('Initial URL from notification:', message.data.url);
      return message.data.url as string;
    }

    console.log('No initial URL found');
    return null;
  },
  subscribe(listener: any) {
    const onReceiveURL = ({ url }: { url: string }) => {
      console.log('URL received in subscribe:', url);

      if (url && typeof url === 'string') {
        // Handle alemx.app.link URLs
        if (url.includes('alemx.app.link/reels/')) {
          console.log('Processing alemx.app.link reels URL');
          try {
            const urlParts = url.split('/');
            const reelId = urlParts[urlParts.length - 1];

            // Add safety check for reelId
            if (!reelId || reelId === 'reels') {
              console.log('Navigating to Reels list from alemx.app.link');
              setTimeout(() => {
                try {
                  if (
                    navigationRef.isReady &&
                    navigationRef.isReady() &&
                    navigationRef.current
                  ) {
                    navigationRef.reset({
                      index: 0,
                      routes: [
                        {
                          name: 'BottomTabs',
                          params: {
                            screen: 'ReelsStack',
                            params: {
                              screen: 'Reels',
                              params: {}
                            }
                          }
                        }
                      ]
                    });
                  } else {
                    console.warn('Navigation not ready in linking handler');
                  }
                } catch (error) {
                  console.error('Navigation reset error in linking:', error);
                }
              }, 1000);
              return;
            }

            console.log(
              'Navigating to reels with specific reel at top from alemx.app.link:',
              reelId
            );
            // Add delay and check for navigation readiness
            setTimeout(() => {
              try {
                if (
                  navigationRef.isReady &&
                  navigationRef.isReady() &&
                  navigationRef.current
                ) {
                  navigationRef.reset({
                    index: 0,
                    routes: [
                      {
                        name: 'BottomTabs',
                        params: {
                          screen: 'ReelsStack',
                          params: {
                            screen: 'Reels',
                            params: {
                              addReelAtTop: reelId,
                              fromDeeplink: true
                            }
                          }
                        }
                      }
                    ]
                  });
                } else {
                  console.warn('Navigation not ready in linking handler');
                }
              } catch (error) {
                console.error('Navigation reset error in linking:', error);
              }
            }, 1000);
          } catch (error) {
            console.error('Error processing alemx.app.link URL:', error);
          }
        }

        // Handle alemx.app.link post URLs opened from any device / app
        if (url.includes('alemx.app.link/posts/') || url.includes('alemx.app.link/post/')) {
          try {
            const parts = url.split('/').filter(Boolean);
            const postsIndex = parts.findIndex(
              (segment) => segment === 'posts' || segment === 'post'
            );

            if (postsIndex !== -1 && parts[postsIndex + 1]) {
              const postId = parts[postsIndex + 1];
              const commentIndex = parts.findIndex((segment) => segment === 'comment');
              const commentId =
                commentIndex !== -1 && parts[commentIndex + 1]
                  ? parts[commentIndex + 1]
                  : undefined;

              setTimeout(() => {
                if (
                  navigationRef.isReady &&
                  navigationRef.isReady() &&
                  navigationRef.current
                ) {
                  try {
                    navigationRef.navigate('Post', {
                      postId: postId as string,
                      openComments: !!commentId,
                      ...(commentId && { commentId }),
                      fromDeeplink: true,
                    } as any);
                  } catch (error) {
                    console.error('Navigation error for alemx.app.link post URL:', error);
                  }
                } else {
                  console.warn('Navigation not ready in alemx.app.link post handler');
                }
              }, 1000);
            }
          } catch (error) {
            console.error('Error processing alemx.app.link post URL:', error);
          }
        }

        // Handle alemx:// URLs
        if (url.startsWith('alemx://posts/')) {
          const splittedUrl = url.split('/').filter(Boolean);
          const postId = splittedUrl[1]; // posts/:postId or posts/:postId/comment/:commentId
          const hasComment = splittedUrl[2] === 'comment' && splittedUrl[3];
          const commentId = hasComment ? splittedUrl[3] : undefined;
          setTimeout(() => {
            if (
              navigationRef.isReady &&
              navigationRef.isReady() &&
              navigationRef.current
            ) {
              try {
                navigationRef.navigate('Post', {
                  postId: postId as string,
                  openComments: !!commentId,
                  ...(commentId && { commentId }),
                  // fromDeeplink is handled in-screen via `route.params as any`
                  ...(true && { fromDeeplink: true }),
                } as any);
              } catch (error) {
                console.error('Navigation error in linking:', error);
              }
            } else {
              console.warn('Navigation not ready in linking handler');
            }
          }, 1000);
        }

        // Handle profile deep links (scan QR -> open profile)
        if (url.includes('alemx.app.link/user/') || url.startsWith('alemx://user/')) {
          const parts = url.split('/').filter(Boolean);
          const userSegmentIndex = parts.findIndex((p: string) => p === 'user');
          const profileId = userSegmentIndex >= 0 && parts[userSegmentIndex + 1] ? parts[userSegmentIndex + 1] : null;
          if (profileId && navigationRef.isReady && navigationRef.isReady() && navigationRef.current) {
            setTimeout(() => {
              try {
                (navigationRef as any).navigate('PublicProfile', {
                  screen: 'Profile',
                  params: { id: profileId },
                });
              } catch (err) {
                console.error('Navigation error for profile deeplink:', err);
              }
            }, 500);
          }
        }

        if (url.startsWith('alemx://reels/')) {
          try {
            const splittedUrl = url.split('/');
            const reelId = splittedUrl[splittedUrl.length - 1];

            // Add safety check for reelId
            if (!reelId || reelId === 'reels') {
              console.log('Navigating to Reels list');
              setTimeout(() => {
                try {
                  if (
                    navigationRef.isReady &&
                    navigationRef.isReady() &&
                    navigationRef.current
                  ) {
                    navigationRef.reset({
                      index: 0,
                      routes: [
                        {
                          name: 'BottomTabs',
                          params: {
                            screen: 'ReelsStack',
                            params: {
                              screen: 'Reels',
                              params: {}
                            }
                          }
                        }
                      ]
                    });
                  } else {
                    console.warn('Navigation not ready in linking handler');
                  }
                } catch (error) {
                  console.error('Navigation reset error in linking:', error);
                }
              }, 1000);
              return;
            }

            console.log(
              'Navigating to reels with specific reel at top:',
              reelId
            );
            setTimeout(() => {
              try {
                if (
                  navigationRef.isReady &&
                  navigationRef.isReady() &&
                  navigationRef.current
                ) {
                  navigationRef.reset({
                    index: 0,
                    routes: [
                      {
                        name: 'BottomTabs',
                        params: {
                          screen: 'ReelsStack',
                          params: {
                            screen: 'Reels',
                            params: {
                              addReelAtTop: reelId,
                              fromDeeplink: true
                            }
                          }
                        }
                      }
                    ]
                  });
                } else {
                  console.warn('Navigation not ready in linking handler');
                }
              } catch (error) {
                console.error('Navigation reset error in linking:', error);
              }
            }, 1000);
          } catch (error) {
            console.error('Error processing alemx://reels URL:', error);
          }
        }
      } else {
        console.log('URL is not valid string:', url);
      }
      listener(url);
    };

    const subscription = Linking.addEventListener('url', onReceiveURL);

    const unsubscribeNotification = messaging().onNotificationOpenedApp(
      message => {
        const url = message.data?.url;
        if (url) {
          listener(url);
        }
      }
    );

    return () => {
      subscription.remove();
      unsubscribeNotification();
    };
  }
};
