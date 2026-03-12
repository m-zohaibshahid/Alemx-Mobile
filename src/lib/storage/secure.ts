import { MMKV } from 'react-native-mmkv';
import { SECURE_STORAGE_KEY } from '@env';


export const secureStorage = new MMKV({
  id: 'secure',
  encryptionKey: SECURE_STORAGE_KEY,
});
