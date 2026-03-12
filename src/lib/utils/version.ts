import DeviceInfo from 'react-native-device-info';

export const getAppVersion = () => {
  return {
    version: DeviceInfo.getVersion(),
    buildNumber: DeviceInfo.getBuildNumber(),
    fullVersion: `${DeviceInfo.getVersion()} (${DeviceInfo.getBuildNumber()})`,
    platform: DeviceInfo.getSystemName(),
    platformVersion: DeviceInfo.getSystemVersion()
  };
};

export const getVersionString = () => {
  const versionInfo = getAppVersion();
  return `${versionInfo.fullVersion} - ${versionInfo.platform}`;
};
