import { useState, useEffect, useRef, useCallback } from 'react';
import { AppState, Keyboard } from 'react-native';
import TrackPlayer, { Event, State, useTrackPlayerEvents } from 'react-native-track-player';
import { ReelsData } from 'types/services/reels';

interface UseReelsPlayerProps {
  activeItem: ReelsData | null;
  isScreenFocused: boolean;
  autoplay: boolean;
  hasInitialized: boolean;
}

export function useReelsPlayer({
  activeItem,
  isScreenFocused,
  autoplay,
  hasInitialized
}: UseReelsPlayerProps) {
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

  // Setup TrackPlayer
  useEffect(() => {
    TrackPlayer.setupPlayer();
    return () => {
      TrackPlayer.reset();
    };
  }, []);

  // Handle music playback
  useEffect(() => {
    async function playMusic() {
      await TrackPlayer.reset();
      
      if (!activeItem) return;
      
      // ✅ Check if reel has music from API
      const music = activeItem.reel_music?.[0];
      const musicUrl = music?.music?.music_url;
      
      // ✅ Only use TrackPlayer if there's API music
      // If no API music, video will play with its original audio (unmuted)
      if (!musicUrl) {
        // Stop any existing TrackPlayer playback
        try {
          await TrackPlayer.stop();
          await TrackPlayer.reset();
        } catch (e) {
          // ignore
        }
        return;
      }
      
      if (
        isScreenFocused &&
        autoplay &&
        hasInitialized
      ) {
        await TrackPlayer.add({
          id: activeItem.id.toString(),
          url: musicUrl,
          title: 'Reel Music',
          artist: ''
        });
        setTimeout(async () => {
          await TrackPlayer.play();
        }, 1000);
      }
    }
    playMusic();
    return () => {
      TrackPlayer.stop();
    };
  }, [activeItem, isScreenFocused, autoplay, hasInitialized]);

  // Handle queue ended
  useTrackPlayerEvents([Event.PlaybackQueueEnded], async event => {
    if (event.type === Event.PlaybackQueueEnded && activeItem) {
      // ✅ Only loop if there's API music
      const music = activeItem.reel_music?.[0];
      const musicUrl = music?.music?.music_url;
      
      if (musicUrl) {
      await TrackPlayer.seekTo(0);
      await TrackPlayer.play();
      }
    }
  });

  // Handle app state changes
  useEffect(() => {
    const subscription = AppState.addEventListener('change', async nextAppState => {
      if (nextAppState === 'background' || nextAppState === 'inactive') {
        await TrackPlayer.pause();
      }
    });
    return () => {
      subscription.remove();
    };
  }, []);

  // Handle keyboard visibility
  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', () => {
      setIsKeyboardVisible(true);
    });
    const keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', () => {
      setIsKeyboardVisible(false);
    });
    return () => {
      keyboardDidShowListener.remove();
      keyboardDidHideListener.remove();
    };
  }, []);

  const pauseMusic = useCallback(async () => {
    try {
      const state = await (TrackPlayer as any).getState();
      if (state === State.Playing) {
        await TrackPlayer.pause();
      }
    } catch (error) {
      // Silent fail
    }
  }, []);

  const playMusic = useCallback(async () => {
    try {
      await TrackPlayer.play();
    } catch (error) {
      // Silent fail
    }
  }, []);

  return {
    isKeyboardVisible,
    pauseMusic,
    playMusic
  };
}

