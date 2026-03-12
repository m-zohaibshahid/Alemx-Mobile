import { useCallback, useRef } from 'react';
import { Platform } from 'react-native';
import TrackPlayer, { Event, State, useTrackPlayerEvents } from 'react-native-track-player';
import RNFS from 'react-native-fs';
import type { StoryMusic } from 'navigation/screens/add-story';
import type { ActiveStoryData } from '../index';

export function useStoryMusic(
  music: StoryMusic | null,
  reelPreviewMusic?: string
) {
  const lastMusicUrlRef = useRef<string | null>(null);
  const preloadedResolvedMap = useRef<Record<string, string>>({});
  const preloadedUrlsRef = useRef<Record<string, boolean>>({});

  async function getPathFromUri(uri: string) {
    let resolvedUri = uri;
    
    // Fix incomplete URLs - add CDN prefix if needed
    if (resolvedUri && !resolvedUri.startsWith('http') && !resolvedUri.startsWith('file://') && !resolvedUri.startsWith('ph://') && !resolvedUri.startsWith('assets-library://')) {
      const cleanUrl = resolvedUri.startsWith('/') ? resolvedUri.substring(1) : resolvedUri;
      resolvedUri = `https://dpgpxxmt6druy.cloudfront.net/${cleanUrl}`;
      console.log('🎵 [MUSIC] Fixed incomplete music URL:', { 
        original: uri.substring(0, 50), 
        fixed: resolvedUri.substring(0, 50) 
      });
    }
    
    if (resolvedUri.startsWith('content://')) {
      const destPath = `${RNFS.TemporaryDirectoryPath}/${new Date().getTime()}.mp3`;
      try {
        await RNFS.copyFile(resolvedUri, destPath);
        console.log('🎵 [MUSIC] Copied content:// URI to temp file:', destPath);
        return destPath;
      } catch (error) {
        console.log('⚠️ [MUSIC] Error copying content:// URI, using original:', error);
        return resolvedUri; // Return as is, hoping player can handle it
      }
    }
    
    console.log('🎵 [MUSIC] Using resolved URI:', resolvedUri.substring(0, 50));
    return resolvedUri;
  }

  const playMusic = useCallback(
    async (story: ActiveStoryData | null, customMusicUrl?: string) => {
      const url = customMusicUrl || music?.uri || (story?.music && story.music[0]?.music_url);
      console.log('🎵 [PLAY_MUSIC] Called with:', {
        customMusicUrl: customMusicUrl ? `${customMusicUrl.substring(0, 50)}... (length: ${customMusicUrl.length})` : undefined,
        musicUri: music?.uri ? `${music.uri.substring(0, 50)}... (length: ${music.uri.length})` : undefined,
        storyMusic: story?.music?.[0]?.music_url ? `${story.music[0].music_url.substring(0, 50)}... (length: ${story.music[0].music_url.length})` : undefined,
        finalUrl: url ? `${url.substring(0, 50)}... (length: ${url.length})` : undefined,
        lastPlayed: lastMusicUrlRef.current ? `${lastMusicUrlRef.current.substring(0, 50)}... (length: ${lastMusicUrlRef.current.length})` : undefined,
        fullFinalUrl: url // Log full URL for debugging
      });
      
      if (!url) {
        console.log('❌ [PLAY_MUSIC] No music URL found');
        return;
      }
      
      // Skip if same URL already playing (to avoid stuttering)
      // But only if it's actually the same URL (not just undefined)
      if (lastMusicUrlRef.current === url && url) {
        console.log('⏭️ [PLAY_MUSIC] Music already playing same URL, skipping:', url.substring(0, 50));
        // Verify that TrackPlayer is actually playing
        try {
          const state = await TrackPlayer.getState();
          if (state === State.Playing) {
            console.log('✅ [PLAY_MUSIC] TrackPlayer is already playing, skipping');
            return;
          } else {
            console.log('⚠️ [PLAY_MUSIC] URL matches but TrackPlayer state is:', state, `(${State[state]}) - will restart`);
            // Continue to play if state is not playing
          }
        } catch (e) {
          console.log('⚠️ [PLAY_MUSIC] Could not check TrackPlayer state, continuing:', e);
          // Continue to play if we can't check state
        }
      }
      
      console.log('🎵 [PLAY_MUSIC] Starting playback:', {
        url: url.substring(0, 50),
        previous: lastMusicUrlRef.current?.substring(0, 50)
      });
      
      // Set ref BEFORE playing to prevent duplicate calls
      lastMusicUrlRef.current = url;
      
      try {
        // Get resolved URI (with CDN prefix if needed)
        const resolved = preloadedResolvedMap.current[url] || (await getPathFromUri(url));
        preloadedResolvedMap.current[url] = resolved;
        
        console.log('🎵 [PLAY_MUSIC] Resolved URI:', {
          original: url.substring(0, 50),
          resolved: resolved.substring(0, 50),
          wasCached: !!preloadedResolvedMap.current[url]
        });
        
        // Reset player - CRITICAL on Android to prevent music mixing
        console.log('🎵 [PLAY_MUSIC] Resetting TrackPlayer...', { platform: Platform.OS });
        try {
          // On Android, be more aggressive with reset to prevent music mixing
          if (Platform.OS === 'android') {
            // First stop any playing music
            try {
              await TrackPlayer.stop();
            } catch (e) {
              // ignore
            }
            // Then reset
            await TrackPlayer.reset();
            console.log('✅ [PLAY_MUSIC] Android: TrackPlayer reset successfully');
          } else {
            await TrackPlayer.reset();
            console.log('✅ [PLAY_MUSIC] TrackPlayer reset successfully');
          }
        } catch (resetError) {
          console.error('❌ [PLAY_MUSIC] Error resetting TrackPlayer:', resetError);
          throw resetError;
        }
        
        // Add track
        console.log('🎵 [PLAY_MUSIC] Adding track to player...');
        try {
          await TrackPlayer.add({
            id: resolved,
            url: resolved,
            title: 'Story Music',
            artist: ''
          });
          console.log('✅ [PLAY_MUSIC] Track added successfully');
        } catch (addError) {
          console.error('❌ [PLAY_MUSIC] Error adding track:', addError);
          throw addError;
        }
        
        // Check queue before playing
        try {
          const queue = await TrackPlayer.getQueue();
          console.log('🎵 [PLAY_MUSIC] Queue after add:', queue.length, 'tracks');
        } catch (queueError) {
          console.log('⚠️ [PLAY_MUSIC] Could not get queue:', queueError);
        }
        
        // Play track
        console.log('🎵 [PLAY_MUSIC] Starting playback with resolved URL:', resolved);
        try {
          // Check state before playing
          try {
            const beforeState = await TrackPlayer.getState();
            console.log('🎵 [PLAY_MUSIC] State before play():', beforeState, `(${State[beforeState]})`);
          } catch (e) {
            console.log('⚠️ [PLAY_MUSIC] Could not get state before play:', e);
          }
          
          await TrackPlayer.play();
          console.log('✅ [PLAY_MUSIC] TrackPlayer.play() called successfully');
          
          // Verify playback state immediately
          try {
            const immediateState = await TrackPlayer.getState();
            console.log('🎵 [PLAY_MUSIC] Immediate playback state:', immediateState, `(${State[immediateState]})`);
            
            // If not playing, try again after a short delay
            if (immediateState !== State.Playing) {
              console.log('⚠️ [PLAY_MUSIC] TrackPlayer not in playing state, retrying after delay...');
              setTimeout(async () => {
                try {
                  await TrackPlayer.play();
                  const retryState = await TrackPlayer.getState();
                  console.log('🎵 [PLAY_MUSIC] Retry playback state:', retryState, `(${State[retryState]})`);
                  if (retryState !== State.Playing) {
                    console.error('❌ [PLAY_MUSIC] Still not playing after retry!');
                  }
                } catch (retryError) {
                  console.error('❌ [PLAY_MUSIC] Error on retry:', retryError);
                }
              }, 300);
            } else {
              console.log('✅ [PLAY_MUSIC] TrackPlayer is in Playing state!');
            }
          } catch (stateError) {
            console.error('❌ [PLAY_MUSIC] Could not get immediate playback state:', stateError);
          }
          
          // Verify playback state after a longer delay to ensure it's actually playing
          setTimeout(async () => {
            try {
              const state = await TrackPlayer.getState();
              const position = await TrackPlayer.getPosition().catch(() => 0);
              const duration = await TrackPlayer.getDuration().catch(() => 0);
              console.log('🎵 [PLAY_MUSIC] Playback state after 500ms:', {
                state: state,
                stateName: State[state],
                position: position.toFixed(2),
                duration: duration.toFixed(2),
                isPlaying: state === State.Playing
              });
              if (state !== State.Playing) {
                console.error('❌ [PLAY_MUSIC] TrackPlayer is NOT in playing state after 500ms!');
                console.error('❌ [PLAY_MUSIC] Current state:', State[state]);
              } else {
                console.log('✅ [PLAY_MUSIC] TrackPlayer is confirmed playing!');
              }
            } catch (stateError) {
              console.error('❌ [PLAY_MUSIC] Could not get playback state:', stateError);
            }
          }, 500);
        } catch (playError) {
          console.error('❌ [PLAY_MUSIC] Error calling TrackPlayer.play():', playError);
          console.error('❌ [PLAY_MUSIC] Error stack:', playError instanceof Error ? playError.stack : 'No stack');
          // Reset ref on error so it can retry
          lastMusicUrlRef.current = null;
          throw playError;
        }
        
        console.log('✅ [PLAY_MUSIC] Music started playing successfully');
      } catch (error) {
        console.error('❌ [PLAY_MUSIC] Error playing music:', error);
        console.error('❌ [PLAY_MUSIC] Error details:', JSON.stringify(error, null, 2));
        // Reset ref on error so it can retry
        lastMusicUrlRef.current = null;
      }
    },
    [music]
  );

  const preloadNextMusic = useCallback(async (nextStory: ActiveStoryData | null) => {
    try {
      if (!nextStory) return;
      const nextUrl = nextStory?.music?.[0]?.music_url || null;
      if (!nextUrl) return;

      const resolved = await getPathFromUri(nextUrl);
      if (preloadedUrlsRef.current[resolved]) return;
      preloadedResolvedMap.current[nextUrl] = resolved;
      preloadedUrlsRef.current[resolved] = true;
    } catch (err) {
      console.log('Error preloading next music:', err);
    }
  }, []);

  const stopMusicRef = useRef<boolean>(false);
  const stopMusic = useCallback(async () => {
    // Prevent multiple simultaneous calls
    if (stopMusicRef.current) {
      return;
    }
    
    const currentUrl = lastMusicUrlRef.current;
    
    // Only reset if there's actually music playing
    if (!currentUrl) {
      return;
    }
    
    stopMusicRef.current = true;
    console.log('🛑 [STOP_MUSIC] Stopping music:', {
      url: currentUrl.substring(0, 50),
      platform: Platform.OS
    });
    
    try {
      // On Android, be more aggressive - stop first, then reset
      if (Platform.OS === 'android') {
        try {
          await TrackPlayer.stop();
          console.log('✅ [STOP_MUSIC] Android: TrackPlayer stopped');
        } catch (e) {
          console.log('⚠️ [STOP_MUSIC] Android: Error stopping TrackPlayer:', e);
        }
        // Small delay on Android to ensure stop completes
        await new Promise(resolve => setTimeout(resolve, 50));
      }
      
      await TrackPlayer.reset();
      console.log('✅ [STOP_MUSIC] TrackPlayer reset successfully');
    } catch (e) {
      try {
        await TrackPlayer.stop();
        console.log('✅ [STOP_MUSIC] TrackPlayer stopped (fallback)');
      } catch (err) {
        console.log('⚠️ [STOP_MUSIC] Error stopping TrackPlayer:', err);
      }
    }
    
    // Only reset ref if we successfully stopped
    lastMusicUrlRef.current = null;
    stopMusicRef.current = false;
    console.log('✅ [STOP_MUSIC] Music stopped and refs cleared');
  }, []);

  const syncMusicWithVideo = useCallback((isPlaying: boolean) => {
    if (isPlaying) {
      TrackPlayer.play();
    } else {
      TrackPlayer.pause();
    }
  }, []);

  useTrackPlayerEvents([Event.PlaybackQueueEnded], async event => {
    if (
      event.type === Event.PlaybackQueueEnded &&
      (reelPreviewMusic || music?.uri)
    ) {
      await TrackPlayer.seekTo(0);
      await TrackPlayer.play();
    }
  });

  return {
    playMusic,
    preloadNextMusic,
    stopMusic,
    syncMusicWithVideo
  };
}

