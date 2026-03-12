import AuthConfig from 'lib/config/auth';
import { secureStorage } from 'lib/storage/secure';


type UserCredentials = {
  access_token: string;
  refresh_token?: string;
};

export function setUserCredentials({ access_token, refresh_token }: UserCredentials) {
  secureStorage.set(AuthConfig.access_token, access_token);

  if (refresh_token) {
    secureStorage.set(AuthConfig.refresh_token, refresh_token);
  }
}

export function clearUserCredentials() {
  secureStorage.set(AuthConfig.access_token, '');
  secureStorage.set(AuthConfig.refresh_token, '');
}

export function getAccessToken() {
  return secureStorage.getString(AuthConfig.access_token);
}
