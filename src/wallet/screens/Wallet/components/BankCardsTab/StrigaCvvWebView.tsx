import React, { FC, useMemo, useCallback, useState } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { WebView } from 'react-native-webview';

type StrigaCvvWebViewProps = {
  applicationId: string;
  uiSecret: string;
  cardId: string;
  width?: number;
  height?: number;
  onCvvReceived?: (cvv: string) => void;
};

/**
 * SIRF CVV NUMBER - Separate component
 */
export const StrigaCvvWebView: FC<StrigaCvvWebViewProps> = ({
  applicationId,
  uiSecret,
  cardId,
  width = 200,
  height = 60,
  onCvvReceived
}) => {
  const [cvvValue, setCvvValue] = useState<string>('');
  const html = useMemo(
    () => `
<!DOCTYPE html>
<html>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <script src="https://www.vault.striga.eu/web/sandbox/v1.1/client.min.js"></script>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      body {
        margin: 0;
        width: 100%;
        height: 100vh;
        background: transparent;
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        color: #fff;
      }
      .container {
        width: 100%;
        text-align: center;
      }
      #striga-card-cvv {
        font-size: 20px !important;
        letter-spacing: 2px !important;
        font-weight: 500 !important;
        color: #fff !important;
        min-height: 40px !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        width: 100% !important;
        visibility: visible !important;
        opacity: 1 !important;
        background: transparent !important;
      }
      #striga-card-cvv * {
        color: #fff !important;
        font-size: 20px !important;
        letter-spacing: 2px !important;
        visibility: visible !important;
        opacity: 1 !important;
      }
      #striga-card-cvv iframe {
        border: none !important;
        width: 100% !important;
        min-height: 40px !important;
        height: 50px !important;
        background: transparent !important;
        display: block !important;
        visibility: visible !important;
        opacity: 1 !important;
      }
    </style>
  </head>
  <body>
    <div class="container">
      <div id="striga-card-cvv"></div>
    </div>
    <script>
      (function() {
        function log(msg) {
          console.log('[CvvWebView] ' + msg);
          if (window.ReactNativeWebView) {
            window.ReactNativeWebView.postMessage(JSON.stringify({
              type: 'DEBUG',
              message: msg
            }));
          }
        }
        
        function getCvvValue() {
          var el = document.getElementById('striga-card-cvv');
          if (el) {
            // Try multiple methods to get CVV
            var text = el.textContent || el.innerText || '';
            var html = el.innerHTML || '';
            
            // Try to get from iframe content (may fail due to cross-origin)
            var iframe = el.querySelector('iframe');
            if (iframe) {
              try {
                var iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
                if (iframeDoc) {
                  var iframeText = iframeDoc.body.textContent || iframeDoc.body.innerText || '';
                  if (iframeText.trim()) {
                    text = iframeText.trim();
                  }
                }
              } catch (e) {
                // Cross-origin access denied - expected
              }
            }
            
            // Extract numbers from text
            var numbers = text.replace(/[^0-9]/g, '');
            if (numbers && numbers.length >= 3) {
              var cvv = numbers.substring(0, 3);
              log('CVV extracted: ' + cvv);
              if (window.ReactNativeWebView) {
                window.ReactNativeWebView.postMessage(JSON.stringify({
                  type: 'CVV_VALUE',
                  cvv: cvv
                }));
              }
              return cvv;
            }
          }
          return null;
        }
        
        function forceVisible() {
          var el = document.getElementById('striga-card-cvv');
          if (el) {
            el.style.display = 'flex';
            el.style.visibility = 'visible';
            el.style.opacity = '1';
            el.style.color = '#fff';
            el.style.width = '100%';
            el.style.minHeight = '40px';
            
            var iframe = el.querySelector('iframe');
            if (iframe) {
              iframe.style.border = 'none';
              iframe.style.width = '100%';
              iframe.style.height = '50px';
              iframe.style.minHeight = '40px';
              iframe.style.background = 'transparent';
              iframe.style.display = 'block';
              iframe.style.visibility = 'visible';
              iframe.style.opacity = '1';
              log('CVV iframe found and styled');
              
              // Try to get CVV value
              setTimeout(function() {
                getCvvValue();
              }, 1000);
            } else {
              log('No CVV iframe yet');
            }
          }
        }
        
        function initStriga() {
          if (!window.StrigaUXPlugin) {
            setTimeout(initStriga, 500);
            return;
          }
          log('Plugin found, initializing CVV...');
          try {
            const plugin = window.StrigaUXPlugin;
            plugin.create('${uiSecret}', { applicationId: '${applicationId}' });
            log('Plugin created');
            
            log('Rendering CVV for cardId: ${cardId}');
            plugin.render('cvv', { id: 'striga-card-cvv', cardId: '${cardId}' })
            .then(function() {
              log('✅ CVV rendered');
              forceVisible();
              setTimeout(forceVisible, 500);
              setTimeout(forceVisible, 1500);
              setTimeout(forceVisible, 3000);
              
              var observer = new MutationObserver(function() {
                forceVisible();
                getCvvValue();
              });
              
              setTimeout(function() {
                var el = document.getElementById('striga-card-cvv');
                if (el) {
                  observer.observe(el, { childList: true, subtree: true, characterData: true, attributes: true });
                  log('CVV Observer attached');
                }
              }, 1000);
              
              setInterval(function() {
                forceVisible();
                getCvvValue();
              }, 2000);
            })
            .catch(function(err) {
              log('❌ CVV Render error: ' + (err ? err.message : 'Unknown'));
              console.error('Error:', err);
            });
          } catch (e) {
            log('❌ CVV Init error: ' + e.message);
            console.error('Error:', e);
          }
        }
        
        log('Starting CVV initialization...');
        if (document.readyState === 'loading') {
          document.addEventListener('DOMContentLoaded', initStriga);
        } else {
          initStriga();
        }
      })();
    </script>
  </body>
</html>
    `,
    [applicationId, uiSecret, cardId]
  );

  const handleMessage = useCallback((event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data || '{}');
      if (data?.type === 'DEBUG') {
        console.log('🐛 [StrigaCvvWebView]:', data.message);
      } else if (data?.type === 'CVV_VALUE' && data?.cvv) {
        console.log('✅ CVV Value received:', data.cvv);
        setCvvValue(data.cvv);
        if (onCvvReceived) {
          onCvvReceived(data.cvv);
        }
      }
    } catch (e) {
      // Ignore
    }
  }, []);

  return (
    <View style={styles.wrapper}>
      {cvvValue ? (
        <View style={styles.cvvDisplay}>
          <Text style={styles.cvvLabel}>CVV</Text>
          <Text style={styles.cvvText}>{cvvValue}</Text>
        </View>
      ) : (
        <View style={[styles.container, { width, height }]}>
          <WebView
            originWhitelist={['*']}
            source={{ html, baseUrl: 'https://www.vault.striga.eu' }}
            javaScriptEnabled
            domStorageEnabled
            onMessage={handleMessage}
            style={styles.webview}
            scrollEnabled={false}
            showsVerticalScrollIndicator={false}
            showsHorizontalScrollIndicator={false}
            onLoad={() => {
              console.log('✅ CVV WebView loaded');
            }}
            onError={(syntheticEvent) => {
              const { nativeEvent } = syntheticEvent;
              console.error('❌ CVV WebView error:', nativeEvent);
            }}
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center'
  },
  container: {
    overflow: 'hidden',
    backgroundColor: 'transparent'
  },
  webview: {
    flex: 1,
    backgroundColor: 'transparent'
  },
  cvvDisplay: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10
  },
  cvvLabel: {
    fontSize: 8,
    color: 'rgba(255, 255, 255, 0.4)',
    fontWeight: '600',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    marginBottom: 8
  },
  cvvText: {
    fontSize: 20,
    letterSpacing: 2,
    fontWeight: '500',
    color: '#fff'
  }
});

export default StrigaCvvWebView;

