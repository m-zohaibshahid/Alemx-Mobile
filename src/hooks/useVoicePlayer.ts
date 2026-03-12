import { useState, useCallback } from 'react';
import { Alert } from 'react-native';
import TrackPlayer, { useTrackPlayerEvents, Event } from 'react-native-track-player';
import type { VoiceChat } from 'components/chat/organisms/voice-item-list';

export function useVoicePlayer() {
  const [currentTrackId, setCurrentTrackId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeVoiceMessage, setActiveVoiceMessage] = useState<VoiceChat | null>(null);

  const handlePlay = useCallback(async (item: VoiceChat) => {
    const trackId = item.id.toString();

    try {
      const currentTrack = await TrackPlayer.getActiveTrack();
      const playback = await TrackPlayer.getPlaybackState();
      const state = playback?.state;

      if (currentTrack?.id === trackId) {
        if (state === 'playing') {
          await TrackPlayer.pause();
          setIsPlaying(false);
        } else {
          await TrackPlayer.play();
          setIsPlaying(true);
        }
        setActiveVoiceMessage(item);
        return;
      }

      await TrackPlayer.reset();
      await TrackPlayer.add({
        id: trackId,
        url: item.voiceUrl,
        title: item.name ?? 'Voice message',
        artist: '',
      });
      await TrackPlayer.play();

      setCurrentTrackId(trackId);
      setIsPlaying(true);
      setActiveVoiceMessage(item);
    } catch (err) {
      console.log("Playback error:", err);
      Alert.alert("Playback error", "Unable to play this track");
    }
  }, []);

  const handleCloseVoiceMessage = useCallback(async () => {
    try {
      await TrackPlayer.stop();
      setIsPlaying(false);
      setCurrentTrackId(null);
      setActiveVoiceMessage(null);
    } catch (err) {
      console.log("Error stopping track:", err);
    }
  }, []);

  useTrackPlayerEvents([Event.PlaybackQueueEnded], (event) => {
    if (event.type === Event.PlaybackQueueEnded) {
      if (activeVoiceMessage?.id.toString() === currentTrackId) {
        setIsPlaying(false);
        setCurrentTrackId(null);
      }
    }
  });

  return {
    currentTrackId,
    isPlaying,
    activeVoiceMessage,
    handlePlay,
    handleCloseVoiceMessage,
  };
}
