// import { useRef, useCallback, useState } from 'react';
// import { WebView } from 'react-native-webview';

// interface StrigaRenderOptions {
//   cardId: string;
//   hideData: boolean;
//   enableCardNumberCopy?: boolean;
//   maskedCardNumber: string;
//   copyButtonSvgIcon?: string;
// }

// interface StrigaRenderCallback {
//   isCardNumberCopied?: boolean;
// }

// /**
//  * Hook to interact with Striga Client SDK via WebView
//  * Since Striga SDK is a web-based library, we use WebView to load and execute it
//  */
// export const useStrigaSDK = () => {
//   const webViewRef = useRef<WebView>(null);
//   const [isSDKReady, setIsSDKReady] = useState(false);
//   const [renderCallbacks, setRenderCallbacks] = useState<Map<string, (data: StrigaRenderCallback) => void>>(new Map());

//   // Initialize Striga SDK in WebView
//   const initializeSDK = useCallback((secretKey: string, applicationId: string) => {
//     const initScript = `
//       (function() {
//         if (window.StrigaUXPlugin && window.StrigaSDKInitialized) {
//           return; // Already initialized
//         }
        
//         // Load Striga SDK script
//         const script = document.createElement('script');
//         script.src = 'https://www.vault.striga.eu/web/sandbox/v1.1/client.min.js';
//         script.onload = function() {
//           if (window.StrigaUXPlugin && window.StrigaUXPlugin.create) {
//             try {
//               window.StrigaUXPlugin.create('${secretKey}', '${applicationId}');
//               window.StrigaSDKInitialized = true;
//               window.ReactNativeWebView.postMessage(JSON.stringify({
//                 type: 'STRIGA_SDK_READY',
//                 success: true
//               }));
//             } catch (error) {
//               window.ReactNativeWebView.postMessage(JSON.stringify({
//                 type: 'STRIGA_SDK_ERROR',
//                 error: error.message
//               }));
//             }
//           }
//         };
//         script.onerror = function() {
//           window.ReactNativeWebView.postMessage(JSON.stringify({
//             type: 'STRIGA_SDK_ERROR',
//             error: 'Failed to load Striga SDK'
//           }));
//         };
//         document.head.appendChild(script);
//       })();
//       true; // Required for injectJavaScript
//     `;

//     webViewRef.current?.injectJavaScript(initScript);
//   }, []);

//   // Render card number using Striga SDK
//   const renderCardNumber = useCallback((
//     containerId: string,
//     options: StrigaRenderOptions,
//     callback?: (data: StrigaRenderCallback) => void
//   ) => {
//     if (!isSDKReady) {
//       console.warn('Striga SDK is not ready yet');
//       return;
//     }

//     // Store callback for this render call
//     if (callback) {
//       setRenderCallbacks(prev => {
//         const newMap = new Map(prev);
//         newMap.set(containerId, callback);
//         return newMap;
//       });
//     }

//     const renderScript = `
//       (function() {
//         try {
//           if (!window.StrigaUXPlugin || !window.StrigaUXPlugin.render) {
//             window.ReactNativeWebView.postMessage(JSON.stringify({
//               type: 'RENDER_ERROR',
//               containerId: '${containerId}',
//               error: 'StrigaUXPlugin not available'
//             }));
//             return;
//           }

//           const options = ${JSON.stringify(options)};
          
//           window.StrigaUXPlugin.render(
//             '${containerId}',
//             options,
//             function(data) {
//               window.ReactNativeWebView.postMessage(JSON.stringify({
//                 type: 'RENDER_CALLBACK',
//                 containerId: '${containerId}',
//                 data: data
//               }));
//             }
//           );
//         } catch (error) {
//           window.ReactNativeWebView.postMessage(JSON.stringify({
//             type: 'RENDER_ERROR',
//             containerId: '${containerId}',
//             error: error.message
//           }));
//         }
//       })();
//       true; // Required for injectJavaScript
//     `;

//     webViewRef.current?.injectJavaScript(renderScript);
//   }, [isSDKReady]);

//   // Handle messages from WebView
//   const handleMessage = useCallback((event: any) => {
//     try {
//       const message = JSON.parse(event.nativeEvent.data);
      
//       switch (message.type) {
//         case 'STRIGA_SDK_READY':
//           setIsSDKReady(true);
//           console.log('✅ Striga SDK initialized successfully');
//           break;
//         case 'STRIGA_SDK_ERROR':
//           console.error('❌ Striga SDK Error:', message.error);
//           setIsSDKReady(false);
//           break;
//         case 'RENDER_CALLBACK':
//         case 'STRIGA_RENDER_CALLBACK':
//           const callback = renderCallbacks.get(message.containerId);
//           if (callback) {
//             callback(message.data);
//             // Clean up callback
//             setRenderCallbacks(prev => {
//               const newMap = new Map(prev);
//               newMap.delete(message.containerId);
//               return newMap;
//             });
//           }
//           // Also log copy events
//           if (message.containerId === 'cardNumber' && message.data?.isCardNumberCopied) {
//             console.log('✅ Card number copied successfully!');
//           } else if (message.containerId === 'cvv' && (message.data?.isCardNumberCopied || message.data?.isCvvCopied)) {
//             console.log('✅ CVV copied successfully!');
//           }
//           break;
//         case 'RENDER_ERROR':
//           console.error('Striga Render Error:', message.error);
//           const errorCallback = renderCallbacks.get(message.containerId);
//           if (errorCallback) {
//             errorCallback({});
//             setRenderCallbacks(prev => {
//               const newMap = new Map(prev);
//               newMap.delete(message.containerId);
//               return newMap;
//             });
//           }
//           break;
//       }
//     } catch (error) {
//       console.error('Error parsing WebView message:', error);
//     }
//   }, [renderCallbacks]);

//   // Render CVV using Striga SDK (similar to card number)
//   const renderCVV = useCallback((
//     containerId: string,
//     options: StrigaRenderOptions,
//     callback?: (data: StrigaRenderCallback) => void
//   ) => {
//     if (!isSDKReady) {
//       console.warn('Striga SDK is not ready yet');
//       return;
//     }

//     // Store callback for this render call
//     if (callback) {
//       setRenderCallbacks(prev => {
//         const newMap = new Map(prev);
//         newMap.set(containerId, callback);
//         return newMap;
//       });
//     }

//     const renderScript = `
//       (function() {
//         try {
//           if (!window.StrigaUXPlugin || !window.StrigaUXPlugin.render) {
//             window.ReactNativeWebView.postMessage(JSON.stringify({
//               type: 'RENDER_ERROR',
//               containerId: '${containerId}',
//               error: 'StrigaUXPlugin not available'
//             }));
//             return;
//           }

//           const options = ${JSON.stringify(options)};
          
//           window.StrigaUXPlugin.render(
//             '${containerId}',
//             options,
//             function(data) {
//               window.ReactNativeWebView.postMessage(JSON.stringify({
//                 type: 'RENDER_CALLBACK',
//                 containerId: '${containerId}',
//                 data: data
//               }));
//             }
//           );
//         } catch (error) {
//           window.ReactNativeWebView.postMessage(JSON.stringify({
//             type: 'RENDER_ERROR',
//             containerId: '${containerId}',
//             error: error.message
//           }));
//         }
//       })();
//       true; // Required for injectJavaScript
//     `;

//     webViewRef.current?.injectJavaScript(renderScript);
//   }, [isSDKReady]);

//   // HTML content for WebView with both cardNumber and CVV containers
//   const getWebViewHTML = useCallback(() => {
//     return `
//       <!DOCTYPE html>
//       <html>
//         <head>
//           <meta charset="utf-8">
//           <meta name="viewport" content="width=device-width, initial-scale=1.0">
//           <style>
//             body {
//               margin: 0;
//               padding: 0;
//               background: transparent;
//             }
//             #cardNumber, #cvv {
//               width: 100%;
//               height: 50%;
//             }
//             #cardNumber {
//               margin-bottom: 10px;
//             }
//           </style>
//         </head>
//         <body>
//           <div id="cardNumber"></div>
//           <div id="cvv"></div>
//         </body>
//       </html>
//     `;
//   }, []);

//   return {
//     webViewRef,
//     isSDKReady,
//     initializeSDK,
//     renderCardNumber,
//     renderCVV,
//     handleMessage,
//     getWebViewHTML
//   };
// };

