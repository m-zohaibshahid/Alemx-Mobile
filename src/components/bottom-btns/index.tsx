import { useCallback } from 'react';
import { GestureResponderEvent, Platform } from 'react-native';

import { useNavigation } from '@react-navigation/native';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { Camera } from 'react-native-vision-camera';

import { showErrorToast } from 'lib/utils/toast';

import MenuSheet from 'components/bottom-sheets/menu-sheet';
import MenuSheetButton from 'components/menu-sheet-button';

import type { RootStackScreenProps } from 'types/navigation';
import type { MenuSheetButtonProps } from 'components/menu-sheet-button';

import PostIcon from 'assets/svgs/postChat.svg';
import CopyIcon from 'assets/svgs/copyLight.svg';
import SoundIcon from 'assets/svgs/sound.svg';
import ReelsIcon from 'assets/svgs/reels.svg';

interface BottomBtnsProps {
  menuSheetRef: React.RefObject<BottomSheetModal> | null;
}

function BottomBtns({ menuSheetRef }: BottomBtnsProps) {
  const navigation =
    useNavigation<RootStackScreenProps<'BottomTabs'>['navigation']>();

  const handleNavigateToAddStory = async () => {
    // ✅ Navigate directly to AddStory (like AddReel)
    const cameraPermission = await Camera.requestCameraPermission();
    const microphonePermission = await Camera.requestMicrophonePermission();

    if (cameraPermission === 'denied' || microphonePermission === 'denied') {
      showErrorToast('Camera or Microphone permission not granted.');
    } else {
      navigation.navigate('AddStory');
    }
  };

  async function handleNavigateToAddReel() {
    const cameraPermission = await Camera.requestCameraPermission();
    const microphonePermission = await Camera.requestMicrophonePermission();

    if (cameraPermission === 'denied' || microphonePermission === 'denied') {
      showErrorToast('Camera or Microphone permission not granted.');
    } else {
      navigation.navigate('AddReel');
    }
    // navigation.navigate('AddReel');
  }

  const bottomBtns: MenuSheetButtonProps[] = [
    {
      icon: <PostIcon />,
      text: 'Create Post',
      onPress: (e?: GestureResponderEvent) => {
        e?.preventDefault();
        handleSheetDismiss();
        navigation.navigate('AddPost');
      }
    },
    {
      icon: <CopyIcon />,
      text: 'Create Story',
      onPress: (e?: GestureResponderEvent) => {
        e?.preventDefault();
        handleSheetDismiss();
          navigation.navigate('AddStory');
      }
    },
    {
      icon: <ReelsIcon color='#717171' height={20} />,
      text: 'Create Reel',
      onPress: (e?: GestureResponderEvent) => {
        e?.preventDefault();
        handleSheetDismiss();
        handleNavigateToAddReel();
      }
    }
    // {
    //   icon: <SoundIcon />,
    //   text: 'Adv Campaigns',
    //   onPress: (e?: GestureResponderEvent) => {
    //     e?.preventDefault();
    //     handleSheetDismiss();
    //     navigation.navigate('AdCampaigns' as any, {
    //       screen: 'AdCampaignsScreen'
    //     });
    //   }
    // }
  ];

  const handleSheetDismiss = useCallback(() => {
    if (menuSheetRef?.current) {
      menuSheetRef.current.dismiss();
    }
  }, [menuSheetRef]);

  return (
    <MenuSheet ref={menuSheetRef} height={bottomBtns.length * 50}>
      {bottomBtns.map(btn => (
        <MenuSheetButton
          key={btn.text}
          icon={btn.icon}
          text={btn.text}
          onPress={btn.onPress}
        />
      ))}
    </MenuSheet>
  );
}

export default BottomBtns;
