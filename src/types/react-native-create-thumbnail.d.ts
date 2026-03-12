declare module 'react-native-create-thumbnail' {
  export interface ThumbnailOptions {
    url: string;
    timeStamp?: number;
    format?: 'jpeg' | 'png';
    dirSize?: number;
    headers?: object;
    cacheName?: string;
  }

  export interface ThumbnailResponse {
    path: string;
    size: number;
    mime: string;
    width: number;
    height: number;
  }

  export function createThumbnail(options: ThumbnailOptions): Promise<ThumbnailResponse>;
}
