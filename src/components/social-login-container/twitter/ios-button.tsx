import React, { useEffect, useRef, useState } from 'react';

import { Modal, View } from 'react-native';
import { WebView } from 'react-native-webview';

import LoadingModal from 'components/modals/loading';
import useUser from 'store/user';
import { showErrorToast } from 'lib/utils/toast';
import IconButton from 'components/icon-button';
import TwitterBtn from 'assets/svgs/twitter-btn.svg';
import { oauthLogin, oauthRegister } from 'services/user';
import { fetchKycStatus } from '@app/wallet/utils/kycStatus';
import useFieldLinkAuth from 'store/link';
import { getOauthRedirectUrl } from 'services/user/oauth-redirect-url';

import type {
  OauthLoginReqData,
  OauthRegisterReqData
} from 'types/services/user';

const TwitterSignInButtonIOS = ({ authType }: { authType: string }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [webViewVisible, setWebViewVisible] = useState(false);
  const [authUrl, setAuthUrl] = useState<string | null>(null);
  const setUser = useUser(state => state.setUser);
  const fieldLinkAuth = useFieldLinkAuth(state => state.fieldLinkAuth);
  const clearFieldLinkAuth = useFieldLinkAuth(
    state => state.clearFieldLinkAuth
  );
  const webViewRef = useRef<WebView>(null);

  // Helper function to extract error message from backend response
  const getErrorMessage = (response: any): string => {
    console.log('🔍 Full response object:', response);
    
    // Check if response has error message
    if (response?.data?.message) {
      return response.data.message;
    }
    
    // Check if response has error field
    if (response?.data?.error) {
      return response.data.error;
    }
    
    // Check if response has error details
    if (response?.data?.errorMessage) {
      return response.data.errorMessage;
    }
    
    // Check if response has error description
    if (response?.data?.error_description) {
      return response.data.error_description;
    }
    
    // Default fallback
    return 'An unexpected error occurred';
  };


  // Helper function to check if URL contains error indicators
  const isErrorUrl = (url: string): boolean => {
    return url.includes('error') || 
           url.includes('failed') || 
           url.includes('invalid') ||
           url.includes('unauthorized') ||
           url.includes('forbidden') ||
           url.includes('not-found') ||
           url.includes('server-error');
  };

  async function handleRegister() {
    setIsLoading(true);
    try {
      const response = await getOauthRedirectUrl(authType);
      
      if (response && response.data) {
        const redirectUrl = response.data;
        setAuthUrl(redirectUrl);
        setWebViewVisible(true);
      } else {
        console.log('OAuth redirect URL response:', response);
        const errorMessage = getErrorMessage(response);
        showErrorToast(`Failed to start Twitter authentication: ${errorMessage}`);
      }
    } catch (error) {
      console.error('Error fetching Twitter auth URL:', error);
      showErrorToast('Failed to start Twitter authentication');
    } finally {
      setIsLoading(false);
    }
  }

  async function handleWebViewNavigationStateChange(navState: { url: string }) {
    const { url } = navState;
    console.log('🔍 WebView navigation state changed:', url);
    console.log('🔍 Processing URL for OAuth flow...');

    // Check for error URLs in navigation state change
    if (isErrorUrl(url)) {
      console.log('🛑 Error URL detected in navigation state, closing WebView');
      setWebViewVisible(false);
      showErrorToast('Authentication failed. Please try again.');
      return;
    }

    if (url.startsWith('alemx://register')) {
      console.log('✅ Twitter register callback received');
      setWebViewVisible(false);

      const parts = url.replace('alemx://register/', '').split('/');

      if (parts.length === 2) {
        const userId = parts[0] as string;
        const tempSession = parts[1] as string;

        try {
          const data = {
            provider: 'twitter',
            user_id: userId
          } as const;

          const res = await oauthRegister({
            data: data as OauthRegisterReqData,
            idToken: tempSession!
          });
          clearFieldLinkAuth();

          if (res && res.data && res.success) {
            setUser(res.data);
            
            // Check KYC status after successful registration
            try {
              await fetchKycStatus();
            } catch (kycError) {
              console.error('❌ Error checking KYC status after Twitter registration:', kycError);
            }
          } else {
            console.log('Twitter register response:', res);
            const errorMessage = getErrorMessage(res);
            showErrorToast(`Registration failed: ${errorMessage}`);
          }
        } catch (error) {
          console.error('Twitter register error:', error);
          showErrorToast('Unable to register right now');
        }
      } else {
        showErrorToast(`Unexpected URL format: ${url}`);
      }
    }

    if (url.startsWith('alemx://login')) {
      console.log('✅ Twitter login callback received');
      setWebViewVisible(false);

      const parts = url.replace('alemx://login/', '').split('/');

      if (parts.length === 2) {
        const userId = parts[0];
        const tempSession = parts[1];

        try {
          const data = {
            provider: 'twitter',
            user_id: userId
          } as const;

          const res = await oauthLogin({
            data: data as OauthLoginReqData,
            idToken: tempSession!
          });
          clearFieldLinkAuth();

          if (res && res.data && res.success) {
            setUser(res.data);
          } else {
            console.log('Twitter login response:', res);
            const errorMessage = getErrorMessage(res);
            showErrorToast(`Login failed: ${errorMessage}`);
          }
        } catch (error) {
          console.error('Twitter login error:', error);
          showErrorToast('Unable to login right now');
        }
      } else {
        showErrorToast(`Unexpected URL format: ${url}`);
      }
    }
  }

  function handleWebViewShouldStartLoadWithRequest(request: { url: string }) {
    const { url } = request;
    console.log('🚀 WebView should start load with request:', url);

    // Intercept error URLs to prevent WebView from loading them
    if (isErrorUrl(url)) {
      console.log('🛑 Intercepting error URL, closing WebView and showing error toast');
      setWebViewVisible(false);
      showErrorToast('Authentication failed. Please try again.');
      return false; // Prevent WebView from loading the error URL
    }

    // Let the backend process the callback URL and return the redirect schema
    // Don't intercept callback URLs - let them load so backend can process and redirect

    if (url.startsWith('alemx://')) {
      console.log('🎯 Intercepted alemx:// redirect schema from backend:', url);
      
      if (url.startsWith('alemx://login')) {
        console.log('✅ Intercepted Twitter login redirect schema, closing WebView');
        setWebViewVisible(false);
        
        const parts = url.replace('alemx://login/', '').split('/');
        
        if (parts.length === 2) {
          const userId = parts[0];
          const tempSession = parts[1];
          
          const data = {
            provider: 'twitter',
            user_id: userId
          } as const;
          
          oauthLogin({
            data: data as OauthLoginReqData,
            idToken: tempSession!
          }).then(res => {
            clearFieldLinkAuth();
            if (res && res.data && res.success) {
              setUser(res.data);
              
              // Check KYC status after successful login
              fetchKycStatus().catch(kycError => {
                console.error('❌ Error checking KYC status after Twitter login:', kycError);
              });
            } else {
              console.log('Twitter login response:', res);
              const errorMessage = getErrorMessage(res);
              showErrorToast(`Login failed: ${errorMessage}`);
            }
          }).catch(error => {
            // console.error('Twitter login error:', error);
            showErrorToast('Unable to login right now');
          });
        }
        
        return false; // Prevent WebView from loading this URL
      }
      
      if (url.startsWith('alemx://register')) {
        console.log('✅ Intercepted Twitter register redirect schema, closing WebView');
        setWebViewVisible(false);
        
        const parts = url.replace('alemx://register/', '').split('/');
        
        if (parts.length === 2) {
          const userId = parts[0];
          const tempSession = parts[1];
          
          const data = {
            provider: 'twitter',
            user_id: userId
          } as const;
          
          oauthRegister({
            data: data as OauthRegisterReqData,
            idToken: tempSession!
          }).then(res => {
            clearFieldLinkAuth();
            if (res && res.data && res.success) {
              setUser(res.data);
              
              // Check KYC status after successful registration
              fetchKycStatus().catch(kycError => {
                console.error('❌ Error checking KYC status after Twitter registration:', kycError);
              });
            } else {
              console.log('Twitter register response:', res);
              const errorMessage = getErrorMessage(res);
              showErrorToast(`Registration failed: ${errorMessage}`);
            }
          }).catch(error => {
            console.error('Twitter register error:', error);
            showErrorToast('Unable to register right now');
          });
        }
        
        return false; // Prevent WebView from loading this URL
      }
    }
    
    return true; // Allow WebView to load other URLs
  }

  const injectCustomSVGButton = `
  (function() {
    setTimeout(function() {
      // Создаем контейнер для кнопки
      const buttonContainer = document.createElement('div');
      buttonContainer.style.position = 'absolute';
      buttonContainer.style.top = '2.1px';
      buttonContainer.style.left = '1px';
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
          <path d="M18 6L6 18" stroke="black" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M6 6L18 18" stroke="black" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      \`;

      buttonContainer.addEventListener('click', function() {
        window.ReactNativeWebView.postMessage('customSVGButtonClicked');
      });

      document.body.appendChild(buttonContainer);
    }, 200);
  })();
`;

  useEffect(() => {
    console.log('🔍 useEffect triggered, fieldLinkAuth:', fieldLinkAuth);
    if (fieldLinkAuth.startsWith('alemx://')) {
      console.log('🔗 Deep link received, closing WebView and handling OAuth');
      console.log('🔗 Deep link URL:', fieldLinkAuth);
      setWebViewVisible(false);
      handleWebViewNavigationStateChange({ url: fieldLinkAuth });
    }
  }, [fieldLinkAuth]);

  // Debug logging
  console.log('🔍 Component render - webViewVisible:', webViewVisible, 'fieldLinkAuth:', fieldLinkAuth);

  return (
    <View className='flex-row'>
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
            onShouldStartLoadWithRequest={handleWebViewShouldStartLoadWithRequest}
            onError={syntheticEvent => {
              const { nativeEvent } = syntheticEvent;
              console.error('WebView error:', nativeEvent);
              setWebViewVisible(false);
              showErrorToast('Authentication failed. Please try again.');
            }}
            onHttpError={syntheticEvent => {
              const { nativeEvent } = syntheticEvent;
              console.error('WebView HTTP error:', nativeEvent);
              setWebViewVisible(false);
              showErrorToast('Authentication failed. Please try again.');
            }}
            onLoadStart={() => {
              console.log('🚀 WebView started loading');
            }}
            onLoadEnd={() => {
              console.log('✅ WebView finished loading');
              webViewRef.current?.injectJavaScript(injectCustomSVGButton);
            }}
            onMessage={event => {
              if (event.nativeEvent.data === 'customSVGButtonClicked') {
                setWebViewVisible(false);
              }
            }}
            startInLoadingState
            cacheMode='LOAD_NO_CACHE'
            cacheEnabled={false}
          />
        </Modal>
      )}
    </View>
  );
};

export default TwitterSignInButtonIOS;
