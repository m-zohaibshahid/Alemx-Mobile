import { useAppTheme } from '@app/wallet/common/theme';
import { useCallback, useEffect, useState } from 'react';
import { useWalletSettingsStore } from 'store/walletSettings';
// Wallet Redux types removed
type WalletSettings = any;
import { AppText, AppView, useAppBottomDrawer } from '@app/wallet/common/components';
import { AppCheckBox } from '@app/wallet/common/components/AppCheckBox/AppCheckBox';
import { AppButton } from '@app/wallet/common/components/AppButton/AppButton';
import { WalletSettingsId } from '@app/wallet/screens/Wallet/constants';

export function SettingsModalContent() {
  const { colors } = useAppTheme();
  const { closeBottomDrawer } = useAppBottomDrawer();

  const settings = useWalletSettingsStore((s) => s.settings);
  const setSettings = useWalletSettingsStore((s) => s.setSettings);
  const [localSettings, setLocalSettings] = useState(settings ?? []);


  const toggleSetting = useCallback((index: number) => {
    setLocalSettings(prev => {
      const next = prev.map((item, idx) => (idx === index ? { ...item, isChecked: !item.isChecked } : item));
      const id = next?.[index]?.id;
      console.log('[WalletSettings] toggleSetting (local)', { index, id, next });
      return next;
    });
  }, []);

  const onConfirm = useCallback(() => {
    setSettings(localSettings);
    console.log('[WalletSettings] onConfirm - applied settings', localSettings);
    closeBottomDrawer();
  }, [closeBottomDrawer, localSettings, setSettings]);
 useEffect(() => {
    setLocalSettings(settings ?? []);
  }, [settings]);

  return (
    <>
      <AppView
        marginBottom={30}
        backgroundColor={colors.inputBorderColor}
        gap={1}
        justifyContent="space-between"
      >
  {localSettings.map((item, index) => (
          <AppView
            key={item.title}
            paddingVertical={10}
            width="100%"
            flexDirection="row"
            alignItems="flex-start"
            backgroundColor={colors.primaryLightColor}
          >
            <AppView marginTop={3}>
              <AppCheckBox
                value={item.isChecked}
                onPress={() => toggleSetting(index)}
              />
            </AppView>
            <AppView gap={5} flex={1}>
              <AppText textStyle="medium_14_20">{item.title}</AppText>
              <AppText color={colors.inputLabelColor} textStyle="regular_14_20">
                {item.subTitle}
              </AppText>
            </AppView>
          </AppView>
        ))}
      </AppView>
      <AppButton onPress={onConfirm} title="CONFIRM" />
    </>
  );
}
