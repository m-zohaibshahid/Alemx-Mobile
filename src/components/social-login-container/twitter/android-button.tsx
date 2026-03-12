import React, { useRef, useState } from 'react';

import { Modal, View } from 'react-native';
import { WebView } from 'react-native-webview';

import LoadingModal from 'components/modals/loading';
import IconButton from 'components/icon-button';

import TwitterBtn from 'assets/svgs/twitter-btn.svg';

import { oauthLogin, oauthRegister } from 'services/user';
import { getOauthRedirectUrl } from 'services/user/oauth-redirect-url';

import useUser from 'store/user';

import { showErrorToast } from 'lib/utils/toast';
import { fetchKycStatus } from '@app/wallet/utils/kycStatus';

import type {
  OauthLoginReqData,
  OauthRegisterReqData
} from 'types/services/user';

const TwitterSignInButtonAndorid = ({ authType }: { authType: string }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [webViewVisible, setWebViewVisible] = useState(false);
  const [authUrl, setAuthUrl] = useState<string | null>(null);
  const setUser = useUser(state => state.setUser);
  const webViewRef = useRef<WebView>(null);

  const extractErrorMessage = (error: any): string => {
    return (
      error?.response?.data?.error ||
      error?.response?.data?.message ||
      error?.response?.message ||
      error?.message ||
      'An unexpected error occurred'
    );
  };

  const handleRegister = async () => {
    setIsLoading(true);
    try {
      const response = await getOauthRedirectUrl(authType);
      
      if (!response?.data) {
        throw new Error('No redirect URL received from server');
      }

      const redirectUrl = response.data;
      setAuthUrl(redirectUrl);
      setWebViewVisible(true);
    } catch (error: any) {
      console.error('Error fetching Twitter auth URL:', error);
      const errorMessage = extractErrorMessage(error) || 'Unable to fetch Twitter authentication URL';
      showErrorToast(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOAuthRegister = async (userId: string, tempSession: string) => {
    try {
      const data = {
        provider: 'twitter',
        user_id: userId
      } as const;

      const res = await oauthRegister({
        data: data as OauthRegisterReqData,
        idToken: tempSession
      });

      if (res?.data && res.success) {
        setUser(res.data);
        
        // Check KYC status after successful login/registration
        try {
          await fetchKycStatus();
        } catch (kycError) {
          console.error('❌ Error checking KYC status after Twitter registration:', kycError);
        }
      } else {
        throw new Error('Registration response indicates failure');
      }
    } catch (error: any) {
      console.error('OAuth registration error:', error);
      const errorMessage = extractErrorMessage(error) || 'Registration failed. Please try again.';
      showErrorToast(errorMessage);
    }
  };

  const handleOAuthLogin = async (userId: string, tempSession: string) => {
    try {
      const data = {
        provider: 'twitter',
        user_id: userId
      } as const;

      const res = await oauthLogin({
        data: data as OauthLoginReqData,
        idToken: tempSession
      });

      if (res?.data && res.success) {
        setUser(res.data);
        
        // Check KYC status after successful login
        try {
          await fetchKycStatus();
        } catch (kycError) {
          console.error('❌ Error checking KYC status after Twitter login:', kycError);
        }
      } else {
        throw new Error('Login response indicates failure');
      }
    } catch (error: any) {
      console.error('OAuth login error:', error);
      const errorMessage = extractErrorMessage(error) || 'Login failed. Please try again.';
      showErrorToast(errorMessage);
    }
  };

  const parseCallbackUrl = (url: string, action: 'register' | 'login'): { userId: string; tempSession: string } | null => {
    try {
      const parts = url.replace(`alemx://${action}/`, '').split('/');
      
      if (parts.length !== 2) {
        throw new Error(`Invalid callback URL format: expected 2 parts, got ${parts.length}`);
      }

      const [userId, tempSession] = parts;
      
      if (!userId || !tempSession) {
        throw new Error('Missing required parameters in callback URL');
      }

      return { userId, tempSession };
    } catch (error: any) {
      console.error(`Error parsing ${action} callback URL:`, error);
      showErrorToast(`Invalid authentication response format: ${error.message}`);
      return null;
    }
  };

  const handleWebViewNavigationStateChange = async (navState: {
    url: string;
  }) => {
    const { url } = navState;

    try {
      if (url.startsWith('alemx://register')) {
        console.log('Processing registration callback');
        setWebViewVisible(false);

        const parsed = parseCallbackUrl(url, 'register');
        if (parsed) {
          await handleOAuthRegister(parsed.userId, parsed.tempSession);
        }
      } else if (url.startsWith('alemx://login')) {
        console.log('Processing login callback');
        setWebViewVisible(false);

        const parsed = parseCallbackUrl(url, 'login');
        if (parsed) {
          await handleOAuthLogin(parsed.userId, parsed.tempSession);
        }
      }
    } catch (error: any) {
      console.error('Error handling navigation state change:', error);
      setWebViewVisible(false);
      const errorMessage = extractErrorMessage(error) || 'Authentication process failed';
      showErrorToast(errorMessage);
    }
  };

  const handleWebViewError = (syntheticEvent: any) => {
    const { nativeEvent } = syntheticEvent;
    console.error('WebView error:', nativeEvent);
    
    const errorMessage = nativeEvent?.description || 'Failed to load authentication page';
    showErrorToast(`Authentication error: ${errorMessage}`);
    setWebViewVisible(false);
  };

  const handleWebViewMessage = (event: any) => {
    try {
      if (event.nativeEvent.data === 'customSVGButtonClicked') {
        setWebViewVisible(false);
      }
    } catch (error: any) {
      console.error('Error handling WebView message:', error);
    }
  };

  const injectCustomSVGButton = `
  (function() {
    try {
      setTimeout(function() {
        const buttonContainer = document.createElement('div');
        buttonContainer.style.position = 'absolute';
        buttonContainer.style.top = '-0.1px';
        buttonContainer.style.left = '-0.5px';
        buttonContainer.style.zIndex = 1000;
        buttonContainer.style.width = '50px';
        buttonContainer.style.height = '50px';
        buttonContainer.style.borderRadius = '50%';
        buttonContainer.style.display = 'flex';
        buttonContainer.style.alignItems = 'center';
        buttonContainer.style.justifyContent = 'center';
        buttonContainer.style.cursor = 'pointer';

        buttonContainer.innerHTML = \`
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M18 6L6 18" stroke="black" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"/>
            <path d="M6 6L18 18" stroke="black" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"/>
          </svg>
        \`;

        buttonContainer.addEventListener('click', function() {
          try {
            window.ReactNativeWebView.postMessage('customSVGButtonClicked');
          } catch (error) {
            console.error('Error posting message:', error);
          }
        });

        document.body.appendChild(buttonContainer);
      }, 200);
    } catch (error) {
      console.error('Error injecting custom button:', error);
    }
  })();
`;

  return (
    <>
      {isLoading && <LoadingModal />}
      <IconButton
        onPress={handleRegister}
        className='w-14 h-14 rounded-full items-center justify-center bg-dm-tertiary'>
        <TwitterBtn />
      </IconButton>
      {webViewVisible && authUrl && (
        <Modal visible={webViewVisible} animationType='slide'>
          <WebView
            ref={webViewRef}
            source={{ uri: authUrl }}
            onNavigationStateChange={handleWebViewNavigationStateChange}
            onError={handleWebViewError}
            onLoadEnd={() => {
              try {
                webViewRef.current?.injectJavaScript(injectCustomSVGButton);
              } catch (error) {
                console.error('Error injecting JavaScript:', error);
              }
            }}
            onMessage={handleWebViewMessage}
            startInLoadingState
            cacheMode='LOAD_NO_CACHE'
            cacheEnabled={false}
          />
        </Modal>
      )}
    </>
  );
};

export default TwitterSignInButtonAndorid;
