import React, { useState } from 'react';
import { View, Linking } from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { LatLng, Marker } from 'react-native-maps';
import Clipboard from '@react-native-clipboard/clipboard';

import { showSuccessToast } from 'lib/utils/toast';

import ScreenHeader from 'components/screen-header';
import IconButton from 'components/icon-button';
import ReelsDropDown from 'components/reels-dropdown';

import type { ReelsStackScreenProps } from 'types/navigation';
import type { DropDownReelsType } from '../reels';

import DocumentIcon from 'assets/svgs/post-reels.svg';
import ReelsIcon from 'assets/svgs/reels.svg';
import StoryIcon from 'assets/svgs/story.svg';
import ShareIcon from 'assets/svgs/share-reels.svg';

function LocationReelsScreen({
  route,
  navigation
}: ReelsStackScreenProps<'LocationReels'>) {
  const location = route.params?.location;
  const [isFullMap, setIsFullMap] = useState(false);
  const [isVisibleMenu, setIsVisibleMenu] = useState(false);

  // const tempData = [
  //   {
  //     url: 'https://w0.peakpx.com/wallpaper/157/429/HD-wallpaper-sunset-over-golden-gate-bridge-f1c-architecture-usa-cityscape-beautiful-graphy-golden-gate-bridge-california-bridge-wide-screen-san-francisco-scenery.jpg',
  //     type: 'reel'
  //   },
  //   {
  //     url: 'https://w0.peakpx.com/wallpaper/157/429/HD-wallpaper-sunset-over-golden-gate-bridge-f1c-architecture-usa-cityscape-beautiful-graphy-golden-gate-bridge-california-bridge-wide-screen-san-francisco-scenery.jpg',
  //     type: 'story'
  //   },
  //   {
  //     url: 'https://w0.peakpx.com/wallpaper/157/429/HD-wallpaper-sunset-over-golden-gate-bridge-f1c-architecture-usa-cityscape-beautiful-graphy-golden-gate-bridge-california-bridge-wide-screen-san-francisco-scenery.jpg',
  //     type: 'post'
  //   },
  //   {
  //     url: 'https://w0.peakpx.com/wallpaper/157/429/HD-wallpaper-sunset-over-golden-gate-bridge-f1c-architecture-usa-cityscape-beautiful-graphy-golden-gate-bridge-california-bridge-wide-screen-san-francisco-scenery.jpg',
  //     type: 'reel'
  //   },
  //   {
  //     url: 'https://w0.peakpx.com/wallpaper/157/429/HD-wallpaper-sunset-over-golden-gate-bridge-f1c-architecture-usa-cityscape-beautiful-graphy-golden-gate-bridge-california-bridge-wide-screen-san-francisco-scenery.jpg',
  //     type: 'story'
  //   }
  // ];

  const menuTypes: DropDownReelsType[] = [
    {
      title: 'Open Maps',
      onPress: () => handleOpenAppleMaps()
    },
    {
      title: 'Open Google Maps',
      onPress: () => handleOpenGoogleMaps()
    },
    {
      title: 'Copy Address',
      onPress: () => handleCopy()
    }
  ];

  function handleBack() {
    if (isVisibleMenu) {
      setIsVisibleMenu(false);
    }

    if (isFullMap) {
      setIsFullMap(false);
    } else {
      navigation.goBack();
    }
  }

  // function currentImage(type: string) {
  //   switch (type) {
  //     case 'reel':
  //       return <ReelsIcon color='white' width={24} height={24} />;
  //     case 'story':
  //       return <StoryIcon />;
  //     case 'post':
  //       return <DocumentIcon />;
  //     default:
  //       return <></>;
  //   }
  // }

  function handleOpenGoogleMaps() {
    Linking.openURL(
      `https://www.google.com/maps?q=${location.latitude},${location.longitude}`
    );
    setIsVisibleMenu(false);
  }

  function handleOpenAppleMaps() {
    Linking.openURL(
      `http://maps.apple.com/?ll=${location.latitude},${location.longitude}`
    );
    setIsVisibleMenu(false);
  }

  function handleCopy() {
    Clipboard.setString(
      `${location.country}, ${location.city}, ${location.name}`
    );
    setIsVisibleMenu(false);
    showSuccessToast('The address was successfully copied');
  }

  return (
    <SafeAreaView className='flex-1' edges={[]}>
      <ScreenHeader
        title={location.name as string}
        customHandle={handleBack}
        rightElement={
          isFullMap ? (
            <IconButton
              className='w-[66px] justify-end flex-row'
              onPress={() => setIsVisibleMenu(!isVisibleMenu)}>
              <ShareIcon />
            </IconButton>
          ) : (
            <View className='w-[66px]' />
          )
        }
        st='flex-row justify-between'
        textStyles='text-center'
      />
      <View className='flex-1 relative'>
        {isVisibleMenu && (
          <View className='absolute w-[264px] right-2 top-2 z-50'>
            <ReelsDropDown data={menuTypes} />
          </View>
        )}
        <MapView
          style={{ flex: 1 }}
          initialRegion={{
            latitude: location?.latitude || 37.78825,
            longitude: location?.longitude || -122.4324,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01
          }}
          onPress={() => {
            setIsFullMap(true);
            isVisibleMenu && setIsVisibleMenu(false);
          }}>
          {location && <Marker coordinate={location as unknown as LatLng} />}
        </MapView>
      </View>
    </SafeAreaView>
  );
}

export default LocationReelsScreen;
