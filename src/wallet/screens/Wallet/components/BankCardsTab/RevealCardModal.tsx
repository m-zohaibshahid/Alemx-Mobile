import React from 'react';
import { Modal, View, StyleSheet, TouchableOpacity } from 'react-native';
import { WebView } from 'react-native-webview';
import { AppText, AppView, AppTouchable } from '@app/wallet/common/components';
import { useAppTheme } from '@app/wallet/common/theme';

interface RevealCardModalProps {
  visible: boolean;
  onClose: () => void;
  applicationId: string;
  uiSecret: string;
  cardId: string;
}

export const RevealCardModal: React.FC<RevealCardModalProps> = ({
  visible,
  onClose,
  applicationId,
  uiSecret,
  cardId
}) => {
  const { colors } = useAppTheme();

  const html = `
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
            display: flex; 
            justify-content: center; 
            align-items: center; 
            min-height: 100vh; 
            background: #0D0D1A; 
            color: #fff; 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; 
            padding: 20px;
          }
          #container { 
            text-align: center; 
            width: 100%;
            max-width: 400px;
          }
          .label {
            font-size: 12px;
            color: rgba(255, 255, 255, 0.5);
            text-transform: uppercase;
            letter-spacing: 1px;
            margin-bottom: 8px;
            margin-top: 20px;
          }
          #striga-card-number { 
            font-size: 24px; 
            margin: 8px 0; 
            letter-spacing: 3px; 
            font-weight: 500;
            color: #fff;
            min-height: 40px;
            display: flex;
            align-items: center;
            justify-content: center;
          }
          #striga-card-cvv { 
            font-size: 20px; 
            margin: 8px 0; 
            letter-spacing: 2px; 
            font-weight: 500;
            color: #fff;
            min-height: 32px;
            display: flex;
            align-items: center;
            justify-content: center;
          }
          #striga-card-expiry { 
            font-size: 18px; 
            margin: 8px 0; 
            letter-spacing: 1px; 
            font-weight: 500;
            color: #fff;
            min-height: 28px;
            display: flex;
            align-items: center;
            justify-content: center;
          }
        </style>
      </head>
      <body>
        <div id="container">
          <div class="label">Card Number</div>
          <div id="striga-card-number"></div>
          <div class="label">CVV</div>
          <div id="striga-card-cvv"></div>
          <div class="label">Expiry Date</div>
          <div id="striga-card-expiry"></div>
        </div>
        <script>
          (function() {
            function initStriga() {
              if (!window.StrigaUXPlugin) {
                setTimeout(initStriga, 500);
                return;
              }
              try {
                const plugin = window.StrigaUXPlugin;
                plugin.create('${uiSecret}', { applicationId: '${applicationId}' });
                
                Promise.all([
                  plugin.render('cardNumber', { id: 'striga-card-number', cardId: '${cardId}' }),
                  plugin.render('cvv', { id: 'striga-card-cvv', cardId: '${cardId}' }),
                  plugin.render('expiry', { id: 'striga-card-expiry', cardId: '${cardId}' })
                ]).catch(function(err) {
                  console.error('Striga render error:', err);
                });
              } catch (e) {
                console.error('Striga init error:', e);
              }
            }
            if (document.readyState === 'loading') {
              document.addEventListener('DOMContentLoaded', initStriga);
            } else {
              initStriga();
            }
          })();
        </script>
      </body>
    </html>
  `;

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={[styles.modal, { backgroundColor: colors.primaryLightColor }]}>
          <AppView
            flexDirection="row"
            justifyContent="space-between"
            alignItems="center"
            paddingHorizontal={20}
            paddingTop={20}
            paddingBottom={16}
            borderBottomWidth={1}
            borderBottomColor={colors.inputBorderColor}
          >
            <AppText textStyle="medium_16_24" color={colors.white}>
              Card Details
            </AppText>
            <AppTouchable onPress={onClose} padding={8}>
              <AppText textStyle="medium_20_28" color={colors.white}>
                ✕
              </AppText>
            </AppTouchable>
          </AppView>
          <WebView
            originWhitelist={['*']}
            source={{ html, baseUrl: 'https://www.vault.striga.eu' }}
            javaScriptEnabled
            domStorageEnabled
            style={styles.webview}
          />
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20
  },
  modal: {
    width: '100%',
    height: '70%',
    borderRadius: 16,
    overflow: 'hidden'
  },
  webview: {
    flex: 1,
    backgroundColor: 'transparent'
  }
});

export default RevealCardModal;

