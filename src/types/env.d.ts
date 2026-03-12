declare module '@env' {
  export const WEB_CLIENT_ID: string;
  export const BASE_URL: string;
  export const BASE_APP_URL_SCHEME: string;
  export const WALLET_CONNECT_PROJECT_ID: string;
  export const SECURE_STORAGE_KEY: string;
  export const MF_LICENSE_KEY: string;
  export const CHAT_API_BASE_URL: string;
  export const CHAT_WS_BASE_URL: string;
  export const CHAT_WS_URL: string;
  export const CROSSMINT_API_KEY: string;
}

import { BASE_URL } from '@env';
console.log('Current BASE_URL:', BASE_URL);
