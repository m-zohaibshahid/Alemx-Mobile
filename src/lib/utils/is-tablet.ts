import DeviceInfo from 'react-native-device-info';

export function isTablet() {
  const isTablet = DeviceInfo.isTablet();

  return isTablet;
}
