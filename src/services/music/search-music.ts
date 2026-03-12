import axios from 'axios';
import client from "lib/utils/client";
import { useMutation } from "@tanstack/react-query";
import { StoryConfig } from 'services/stories/config';
interface JamendoApiResponse {
  headers: {
    status: string;
    code: number;
    error_message: string;
    warnings: string;
    results_count: number;
    next: string;
  };
  results: JamendoTrack[];
}

export interface JamendoTrack {
  id: string;
  name: string;
  duration: number;
  artist_id: string;
  artist_name: string;
  artist_idstr: string;
  album_name: string;
  album_id: string;
  license_ccurl: string;
  position: number;
  releasedate: string;
  album_image: string;
  audio: string;
  audiodownload: string;
  prourl: string;
  shorturl: string;
  shareurl: string;
  waveform: string;
  image: string;
  audiodownload_allowed: boolean;
  bookmarked: boolean;
  content_id_free?: boolean;
  localPath?: string;
  music: any;
}

export interface PaginatedResponse {
  data: JamendoApiResponse;
  nextPage: string | null;
}

export async function fetchMusicData(
  value: string,
  limit: number = 10,
  offset: number = 0,
  durationbetween: string = '5_15',
): Promise<PaginatedResponse> {
  const res = await axios.get(
    `https://api.jamendo.com/v3.0/tracks/?client_id=20b4ce4b&format=json&limit=${limit}&offset=${offset}&search=${value}&durationbetween=${durationbetween}`,
    {
      headers: {
        'User-Agent': 'YourAppName/1.0 (your@email.com)',
        Accept: 'application/json'
      }
    }
  );

  const data = res.data as JamendoApiResponse;
  return {
    data,
    nextPage: data.headers.next || null
  };
}
interface bodyRequestProp {
  music_id: string
}

export async function reelsMusicBookmark(body: bodyRequestProp) {
  console.log('bookmark click:', body);
  const res = await client.post(StoryConfig.reelsMusicBookmark, body);
  return res.data;
}

export async function reelsMusicBookmarkDelete(body: bodyRequestProp) {
  console.log('[API CALL] reelsMusicBookmarkDelete called with:', body);
  const url = `${StoryConfig.reelsMusicBookmark}/${body.music_id}`;
  const res = await client.delete(url);
  console.log('[API RESPONSE] reelsMusicBookmarkDelete:', res?.data);
  return res.data;
}

export function useReelsMusicBookmarked() {
  return useMutation({
    mutationFn: (music_id: string) =>
      reelsMusicBookmark({ music_id }),

    onError: (error: any) => {
      console.error('Failed to bookmark music:', error);
      return { success: false, message: 'Action failed' };
    }
  });
}
