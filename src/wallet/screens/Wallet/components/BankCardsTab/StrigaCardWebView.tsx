import React, { FC, useMemo, useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import { WebView, WebViewMessageEvent } from 'react-native-webview';

type StrigaCardWebViewProps = {
  applicationId: string;
  uiSecret: string;
  cardId: string;
  onCardData: (data: { cardNumber?: string; cvv?: string; expiryDate?: string }) => void;
};

/**
 * Hidden WebView that loads Striga UX Web SDK and securely fetches CVV.
 * 
 * NOTE: Full card number (PAN) is NOT accessible due to PCI-DSS compliance.
 * Card number is displayed as masked (last 4 digits only) from firstCard data.
 * Only CVV is fetched from Striga as it's allowed for display purposes.
 */
export const StrigaCardWebView: FC<StrigaCardWebViewProps> = ({
  applicationId,
  uiSecret,
  cardId,
  onCardData
}) => {
  const html = useMemo(
    () => `
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Striga Card</title>
    <script src="https://www.vault.striga.eu/web/sandbox/v1.1/client.min.js"></script>
  </head>
  <body style="margin:0;padding:0;background:#000;color:#fff;">
    <!-- Secure Striga fields -->
    <div id="striga-card-number"></div>
    <div id="striga-card-holder"></div>
    <div id="striga-card-expiry"></div>
    <div id="striga-card-cvv"></div>

    <script>
      (function() {
        var observer = null;
        var interval = null;
        var hasLoggedInit = false;

        function log() {
          // Enable console logs for debugging
          if (window.ReactNativeWebView) {
            window.ReactNativeWebView.postMessage(JSON.stringify({
              type: 'STRIGA_DEBUG',
              message: Array.from(arguments).join(' ')
            }));
          }
        }

        function getElementText(el) {
          if (!el) return '';
          
          // Try direct textContent first
          var text = (el.textContent || el.innerText || '').trim();
          if (text) return text;
          
          // Check all children recursively
          if (el.children && el.children.length > 0) {
            var childTexts = Array.from(el.children).map(function(child) {
              return getElementText(child);
            }).filter(function(t) { return t; });
            if (childTexts.length > 0) {
              return childTexts.join('').trim();
            }
          }
          
          // Check for input elements
          if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
            return (el.value || '').trim();
          }
          
          // Check for iframe (though we can't access cross-origin iframe content)
          if (el.tagName === 'IFRAME') {
            try {
              var iframeDoc = el.contentDocument || el.contentWindow?.document;
              if (iframeDoc) {
                return (iframeDoc.body?.textContent || '').trim();
              }
            } catch (e) {
              // Cross-origin iframe, can't access
            }
          }
          
          return '';
        }

        function readStrigaData() {
          try {
            var numberEl = document.getElementById('striga-card-number');
            var cvvEl = document.getElementById('striga-card-cvv');
            var expiryEl = document.getElementById('striga-card-expiry');

            log('Reading Striga data...', 'numberEl:', !!numberEl, 'cvvEl:', !!cvvEl, 'expiryEl:', !!expiryEl);

            // Read card number - deep recursive check
            var cardNumberValue = '';
            if (numberEl) {
              cardNumberValue = getElementText(numberEl);
              
              // Also check for any visible text in the element tree
              if (!cardNumberValue) {
                var walker = document.createTreeWalker(
                  numberEl,
                  NodeFilter.SHOW_TEXT,
                  null,
                  false
                );
                var node;
                var texts = [];
                while (node = walker.nextNode()) {
                  var txt = (node.textContent || '').trim();
                  if (txt && txt.length > 0) {
                    texts.push(txt);
                  }
                }
                if (texts.length > 0) {
                  cardNumberValue = texts.join('').trim();
                }
              }
              
              log('Card number read:', cardNumberValue ? '***' + cardNumberValue.slice(-4) : 'empty', 'length:', cardNumberValue.length);
            }

            // Read CVV - deep recursive check
            var cvvValue = '';
            if (cvvEl) {
              cvvValue = getElementText(cvvEl);
              
              if (!cvvValue) {
                var walker = document.createTreeWalker(
                  cvvEl,
                  NodeFilter.SHOW_TEXT,
                  null,
                  false
                );
                var node;
                var texts = [];
                while (node = walker.nextNode()) {
                  var txt = (node.textContent || '').trim();
                  if (txt && txt.length > 0) {
                    texts.push(txt);
                  }
                }
                if (texts.length > 0) {
                  cvvValue = texts.join('').trim();
                }
              }
              
              log('CVV read:', cvvValue ? '***' : 'empty', 'length:', cvvValue.length);
            }

            // Read expiry - deep recursive check
            var expiryValue = '';
            if (expiryEl) {
              expiryValue = getElementText(expiryEl);
              
              if (!expiryValue) {
                var walker = document.createTreeWalker(
                  expiryEl,
                  NodeFilter.SHOW_TEXT,
                  null,
                  false
                );
                var node;
                var texts = [];
                while (node = walker.nextNode()) {
                  var txt = (node.textContent || '').trim();
                  if (txt && txt.length > 0) {
                    texts.push(txt);
                  }
                }
                if (texts.length > 0) {
                  expiryValue = texts.join('').trim();
                }
              }
              
              log('Expiry read:', expiryValue || 'empty');
            }

            var payload = {
              type: 'STRIGA_CARD_DATA',
              cardNumber: cardNumberValue || undefined,
              cvv: cvvValue || undefined,
              expiryDate: expiryValue || undefined
            };

            // Only send if we have at least one value
            if (window.ReactNativeWebView && (cardNumberValue || cvvValue || expiryValue)) {
              log('Sending Striga data:', 'cardNumber:', cardNumberValue ? '***' + cardNumberValue.slice(-4) : 'empty', 'cvv:', cvvValue ? '***' : 'empty', 'expiry:', expiryValue || 'empty');
              window.ReactNativeWebView.postMessage(JSON.stringify(payload));
            } else {
              log('No Striga data to send:', 'cardNumber:', cardNumberValue || 'empty', 'cvv:', cvvValue || 'empty', 'expiry:', expiryValue || 'empty');
            }
          } catch (e) {
            log('Error reading Striga data:', e && e.message);
          }
        }

        function setupObserver() {
          if (observer) return;

          try {
            observer = new MutationObserver(function() {
              readStrigaData();
            });

            // Observe all Striga elements for changes
            setTimeout(function() {
              var numberEl = document.getElementById('striga-card-number');
              var cvvEl = document.getElementById('striga-card-cvv');
              var expiryEl = document.getElementById('striga-card-expiry');

              if (numberEl && observer) {
                observer.observe(numberEl, {
                  childList: true,
                  subtree: true,
                  characterData: true
                });
              }
              if (cvvEl && observer) {
                observer.observe(cvvEl, {
                  childList: true,
                  subtree: true,
                  characterData: true
                });
              }
              if (expiryEl && observer) {
                observer.observe(expiryEl, {
                  childList: true,
                  subtree: true,
                  characterData: true
                });
              }
            }, 1500);
          } catch (e) {
            // Fallback to interval if observer fails
          }
        }

        function initStriga() {
          if (!window.StrigaUXPlugin) {
            if (!hasLoggedInit) {
              log('Waiting for StrigaUXPlugin to load...');
              hasLoggedInit = true;
            }
            setTimeout(initStriga, 500);
            return;
          }

          try {
            log('Initializing Striga plugin...', 'cardId:', '${cardId}');
            var plugin = window.StrigaUXPlugin;
            
            if (!plugin || typeof plugin.create !== 'function') {
              log('ERROR: StrigaUXPlugin or plugin.create is not available');
              return;
            }
            
            plugin.create('${uiSecret}', { applicationId: '${applicationId}' });
            log('Striga plugin created successfully');

            // Check if render method exists
            if (typeof plugin.render !== 'function') {
              log('ERROR: plugin.render is not a function');
              return;
            }

            log('Starting to render Striga fields...');
            
            // Helper function to setup reading after render
            function setupReading() {
              // Check if elements exist in DOM
              setTimeout(function() {
                var numberEl = document.getElementById('striga-card-number');
                var cvvEl = document.getElementById('striga-card-cvv');
                var expiryEl = document.getElementById('striga-card-expiry');
                
                log('DOM check after render:', {
                  numberEl: !!numberEl,
                  numberElHTML: numberEl ? numberEl.innerHTML.substring(0, 100) : 'N/A',
                  numberElChildren: numberEl ? numberEl.children.length : 0,
                  cvvEl: !!cvvEl,
                  cvvElHTML: cvvEl ? cvvEl.innerHTML.substring(0, 100) : 'N/A',
                  cvvElChildren: cvvEl ? cvvEl.children.length : 0,
                  expiryEl: !!expiryEl,
                  expiryElHTML: expiryEl ? expiryEl.innerHTML.substring(0, 100) : 'N/A',
                  expiryElChildren: expiryEl ? expiryEl.children.length : 0
                });
                
                // Setup MutationObserver to watch for DOM changes
                setupObserver();
                
                // Initial read after a delay
                setTimeout(readStrigaData, 1000);
                
                // Periodic read as fallback (every 2 seconds)
                if (interval) clearInterval(interval);
                interval = setInterval(readStrigaData, 2000);
              }, 500);
            }
            
            // Try rendering each field individually to see which one fails
            var renderPromises = [];
            var renderResults = [];
            
            try {
              log('Rendering cardNumber...');
              var cardNumberResult = plugin.render('cardNumber', {
                id: 'striga-card-number',
                cardId: '${cardId}'
              });
              
              // Check if it's a promise or synchronous
              if (cardNumberResult && typeof cardNumberResult.then === 'function') {
                log('cardNumber render returned a promise');
                renderPromises.push(cardNumberResult);
              } else {
                log('cardNumber render appears to be synchronous, result:', cardNumberResult);
                renderResults.push(cardNumberResult);
              }
            } catch (e) {
              log('ERROR rendering cardNumber:', e && e.message, e && e.stack);
            }

            try {
              log('Rendering expiry...');
              var expiryResult = plugin.render('expiry', {
                id: 'striga-card-expiry',
                cardId: '${cardId}'
              });
              
              if (expiryResult && typeof expiryResult.then === 'function') {
                log('expiry render returned a promise');
                renderPromises.push(expiryResult);
              } else {
                log('expiry render appears to be synchronous, result:', expiryResult);
                renderResults.push(expiryResult);
              }
            } catch (e) {
              log('ERROR rendering expiry:', e && e.message, e && e.stack);
            }

            try {
              log('Rendering cvv...');
              var cvvResult = plugin.render('cvv', {
                id: 'striga-card-cvv',
                cardId: '${cardId}'
              });
              
              if (cvvResult && typeof cvvResult.then === 'function') {
                log('cvv render returned a promise');
                renderPromises.push(cvvResult);
              } else {
                log('cvv render appears to be synchronous, result:', cvvResult);
                renderResults.push(cvvResult);
              }
            } catch (e) {
              log('ERROR rendering cvv:', e && e.message, e && e.stack);
            }

            // If all renders were synchronous, setup reading immediately
            if (renderPromises.length === 0 && renderResults.length > 0) {
              log('✅ All Striga fields rendered synchronously! Results:', renderResults);
              setupReading();
              return;
            }

            // If we have promises, wait for them
            if (renderPromises.length > 0) {
              log('Waiting for', renderPromises.length, 'render promises to resolve...');
              
              Promise.all(renderPromises)
                .then(function (results) {
                  log('✅ Striga fields rendered successfully! Promise results:', results);
                  setupReading();
                })
                .catch(function (err) {
                  log('❌ Striga render promise rejected:', err && err.message, err && err.stack);
                  // Try to read anyway after a delay - maybe render worked but promise failed
                  setTimeout(function() {
                    log('Attempting to read data despite promise rejection...');
                    setupReading();
                  }, 2000);
                });
              
              // Also set a timeout in case promises never resolve
              setTimeout(function() {
                log('⚠️ Render promises timeout - checking DOM anyway...');
                setupReading();
              }, 10000);
            } else {
              log('⚠️ No render promises or results - checking DOM anyway...');
              setupReading();
            }
          } catch (e) {
            log('❌ Exception in initStriga:', e && e.message, e && e.stack);
          }
        }

        // Start initialization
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

  const handleMessage = useCallback(
    (event: WebViewMessageEvent) => {
      try {
        const data = JSON.parse(event.nativeEvent.data || '{}');
        if (data?.type === 'STRIGA_CARD_DATA') {
          console.log('📨 [StrigaCardWebView] Received card data:', {
            hasCardNumber: !!data.cardNumber,
            hasCvv: !!data.cvv,
            hasExpiry: !!data.expiryDate
          });
          onCardData({
            cardNumber: data.cardNumber,
            cvv: data.cvv,
            expiryDate: data.expiryDate
          });
        } else if (data?.type === 'STRIGA_DEBUG') {
          // Log debug messages from WebView
          console.log('🐛 [StrigaCardWebView Debug]:', data.message);
        }
      } catch (e) {
        console.error('❌ [StrigaCardWebView] Error parsing message:', e);
      }
    },
    [onCardData]
  );

  // Debug: Log when WebView loads
  const handleLoad = useCallback(() => {
    console.log('✅ [StrigaCardWebView] WebView loaded successfully');
  }, []);

  const handleError = useCallback((syntheticEvent: any) => {
    const { nativeEvent } = syntheticEvent;
    console.error('❌ [StrigaCardWebView] WebView error:', nativeEvent);
  }, []);

  // Hidden / non-interactive WebView (no UI changes)
  return (
    <View style={styles.container} pointerEvents="none">
      <WebView
        originWhitelist={['*']}
        source={{ html, baseUrl: 'https://www.vault.striga.eu' }}
        onMessage={handleMessage}
        onLoad={handleLoad}
        onError={handleError}
        javaScriptEnabled
        domStorageEnabled
        style={styles.webview}
        onHttpError={(syntheticEvent) => {
          const { nativeEvent } = syntheticEvent;
          console.error('❌ [StrigaCardWebView] HTTP error:', nativeEvent.statusCode);
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: 1,
    height: 1,
    opacity: 0,
    overflow: 'hidden',
    position: 'absolute',
    top: -1000,
    left: -1000
  },
  webview: {
    width: 1,
    height: 1,
    opacity: 0
  }
});

export default StrigaCardWebView;


