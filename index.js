import './polyfills';

import { AppRegistry } from 'react-native';
import messaging from '@react-native-firebase/messaging';

import App from './App';
import { name as appName } from './app.json';
import { handleBackgroundNotifications } from 'lib/utils/fcm-messaging';
import { IS_ANDROID } from 'lib/constants/platform';

// Register background notification handler implemented in our utils
handleBackgroundNotifications();

AppRegistry.registerComponent(appName, () => App);
