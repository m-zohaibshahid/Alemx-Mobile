import React, { FC, useMemo, useCallback, useState } from 'react';
import { View, StyleSheet, Dimensions, Text } from 'react-native';
import { WebView } from 'react-native-webview';
import StrigaCvvWebView from './StrigaCvvWebView';

type StrigaCardWebViewDisplayProps = {
  applicationId: string;
  uiSecret: string;
  cardId: string;
  width?: number;
  height?: number;
  userName?: string;
  expiryDate?: string;
  cardOpacity?: number;
};

/**
 * SIRF CARD NUMBER - Minimal approach
 */
export const StrigaCardWebViewDisplay: FC<StrigaCardWebViewDisplayProps> = ({
  applicationId,
  uiSecret,
  cardId,
  width = Dimensions.get('window').width * 0.9,
  height = (Dimensions.get('window').width * 0.9) / 1.6,
  expiryDate,
  cardOpacity = 1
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
        background: linear-gradient(135deg, #0D0D1A 0%, #141428 20%, #2A1428 40%, #4A1428 60%, #7A1428 80%, #901428 100%);
        display: flex;
        justify-content: center;
        align-items: center;
        padding: 22px;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        color: #fff;
      }
      .card {
        width: 100%;
        height: 100%;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
      }
      .card-top {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      .logo {
        font-size: 26px;
        font-weight: 700;
        letter-spacing: 1.5px;
        color: #ff3355;
      }
      .virtual-pill {
        padding: 6px 14px;
        border-radius: 16px;
        background-color: rgba(255, 255, 255, 0.16);
        font-size: 10px;
        font-weight: 500;
      }
      .card-middle {
        margin-top: 26px;
      }
      .label {
        font-size: 8px;
        color: rgba(255, 255, 255, 0.4);
        font-weight: 600;
        letter-spacing: 1.5px;
        text-transform: uppercase;
        margin-bottom: 10px;
      }
      #striga-card-number {
        font-size: 26px !important;
        letter-spacing: 3.8px !important;
        font-weight: 700 !important;
        color: #ffffff !important;
        min-height: 40px !important;
        display: flex !important;
        align-items: center !important;
        justify-content: flex-start !important;
        width: 100% !important;
        visibility: visible !important;
        opacity: 1 !important;
        background: transparent !important;
      }
      #striga-card-number * {
        color: #ffffff !important;
        font-size: 40px !important;
        letter-spacing: 3.8px !important;
        font-weight: 700 !important;
        visibility: visible !important;
        // opacity: 1 !important;
      }
      #striga-card-number iframe {
        border: none !important;
        width: 100% !important;
        min-height: 32px !important;
        height: 40px !important;
        background: transparent !important;
        display: block !important;
        visibility: visible !important;
        opacity: 1 !important;
      }
      .card-bottom {
        margin-top: 22px;
        display: flex;
        justify-content: space-between;
        align-items: flex-end;
      }
      .bottom-block {
        display: flex;
        flex-direction: column;
      }
      .bottom-label {
        font-size: 8px;
        color: rgba(255, 255, 255, 0.4);
        font-weight: 600;
        letter-spacing: 1.5px;
        text-transform: uppercase;
        margin-bottom: 4px;
      }
      .bottom-value {
        font-size: 14px;
        letter-spacing: 1px;
        font-weight: 500;
        color: #fff;
      }
      .visa {
        font-size: 20px;
        font-weight: 700;
      }
    </style>
  </head>
  <body>
    <div class="card">
      <div class="card-top">
        <div class="logo">alemx</div>
        <div class="virtual-pill">Virtual</div>
      </div>

      <div class="card-middle">
        <div class="label">CARD NUMBER</div>
        <div id="striga-card-number"></div>
      </div>

      <div class="card-bottom">
        <div class="bottom-block">
          <div class="bottom-label">EXPIRY DATE</div>
          <div class="bottom-value">${expiryDate || '••/••'}</div>
        </div>
        <div class="bottom-block">
          <div class="bottom-label">CVV</div>
          <div class="bottom-value">${cvvValue || '•••'}</div>
        </div>
        <div class="visa">VISA</div>
      </div>
    </div>
    <script>
      (function() {
        function log(msg) {
          console.log('[CardNumber] ' + msg);
          if (window.ReactNativeWebView) {
            window.ReactNativeWebView.postMessage(JSON.stringify({
              type: 'DEBUG',
              message: msg
            }));
          }
        }
        
        function forceVisible() {
          var el = document.getElementById('striga-card-number');
          if (el) {
            el.style.display = 'flex';
            el.style.visibility = 'visible';
            el.style.opacity = '1';
            el.style.color = '#fff';
            el.style.width = '100%';
            el.style.minHeight = '50px';
            
            var iframe = el.querySelector('iframe');
            if (iframe) {
              iframe.style.border = 'none';
              iframe.style.width = '100%';
              iframe.style.height = '60px';
              iframe.style.minHeight = '50px';
              iframe.style.background = 'transparent';
              iframe.style.display = 'block';
              iframe.style.visibility = 'visible';
              iframe.style.opacity = '1';
              log('Iframe found and styled');
            } else {
              log('No iframe yet');
            }
          }
        }
        
        function initStriga() {
          if (!window.StrigaUXPlugin) {
            setTimeout(initStriga, 500);
            return;
          }
          log('Plugin found, initializing...');
          try {
            const plugin = window.StrigaUXPlugin;
            plugin.create('${uiSecret}', { applicationId: '${applicationId}' });
            log('Plugin created');
            
            log('Rendering cardNumber for cardId: ${cardId}');
            plugin.render('cardNumber', { id: 'striga-card-number', cardId: '${cardId}' })
            .then(function() {
              log('✅ Card number rendered');
              forceVisible();
              setTimeout(forceVisible, 500);
              setTimeout(forceVisible, 1500);
              setTimeout(forceVisible, 3000);
              
              var observer = new MutationObserver(function() {
                forceVisible();
              });
              
              setTimeout(function() {
                var el = document.getElementById('striga-card-number');
                if (el) {
                  observer.observe(el, { childList: true, subtree: true, characterData: true, attributes: true });
                  log('Observer attached');
                }
              }, 1000);
              
              setInterval(forceVisible, 2000);
            })
            .catch(function(err) {
              log('❌ Render error: ' + (err ? err.message : 'Unknown'));
              console.error('Error:', err);
            });
          } catch (e) {
            log('❌ Init error: ' + e.message);
            console.error('Error:', e);
          }
        }
        
        log('Starting...');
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
    [applicationId, uiSecret, cardId, cvvValue, expiryDate]
  );

  return (
    <View style={styles.wrapper}>
      <View style={[styles.container, { width, height, borderRadius: 14, opacity: cardOpacity }]}>
        <WebView
          originWhitelist={['*']}
          source={{ html, baseUrl: 'https://www.vault.striga.eu' }}
          javaScriptEnabled
          domStorageEnabled
          style={[styles.webview, { opacity: cardOpacity }]}
          scrollEnabled={false}
          showsVerticalScrollIndicator={false}
          showsHorizontalScrollIndicator={false}
          onLoad={() => {
            console.log('✅ WebView loaded');
          }}
          onError={(syntheticEvent) => {
            const { nativeEvent } = syntheticEvent;
            console.error('❌ WebView error:', nativeEvent);
          }}
        />
      </View>
      {/* Hidden helper WebView for CVV (no visual output, only to fetch cvvValue if needed) */}
      <View style={styles.cvvHelper} pointerEvents="none">
        <StrigaCvvWebView
          applicationId={applicationId}
          uiSecret={uiSecret}
          cardId={cardId}
          width={1}
          height={1}
          onCvvReceived={(cvv) => {
            console.log('✅ CVV received in parent:', cvv);
            setCvvValue(cvv);
          }}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center'
  },
  container: {
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.5,
    shadowRadius: 24,
    elevation: 15
  },
  webview: {
    flex: 1,
    backgroundColor: 'transparent'
  },
  cvvHelper: {
    position: 'absolute',
    width: 1,
    height: 1,
    opacity: 0
  }
});

export default StrigaCardWebViewDisplay;
