import TrackPlayer, { Event } from 'react-native-track-player';
import { trackListener } from 'lib/utils/memory-monitor';

// Store listener subscriptions to clean them up later
let listeners: any[] = [];

export const setupTrackPlayer = async () => {
  try {
    await TrackPlayer.setupPlayer({
      autoHandleInterruptions: true
    });

    // Store all event listeners for proper cleanup
    listeners.push(
      TrackPlayer.addEventListener(Event.RemotePlay, () => TrackPlayer.play())
    );
    listeners.push(
      TrackPlayer.addEventListener(Event.RemotePause, () => TrackPlayer.pause())
    );
    listeners.push(
      TrackPlayer.addEventListener(Event.RemoteStop, () => TrackPlayer.reset())
    );
    listeners.push(
      TrackPlayer.addEventListener(Event.RemoteNext, () =>
        TrackPlayer.skipToNext()
      )
    );
    listeners.push(
      TrackPlayer.addEventListener(Event.RemotePrevious, () =>
        TrackPlayer.skipToPrevious()
      )
    );

    // Track listeners in development
    if (__DEV__) {
      listeners.forEach(() => trackListener('trackPlayer', 'add'));
    }

    console.log('TrackPlayer setup completed successfully');
  } catch (error) {
    console.error('Error setting up TrackPlayer:', error);
  }
};

export const destroyTrackPlayer = async () => {
  try {
    // Remove all event listeners to prevent memory leaks
    listeners.forEach(listener => {
      if (listener && listener.remove) {
        listener.remove();

        // Track listener removal in development
        if (__DEV__) {
          trackListener('trackPlayer', 'remove');
        }
      }
    });
    listeners = [];

    await TrackPlayer.reset();
    console.log('TrackPlayer destroyed successfully');
  } catch (error) {
    console.error('Error destroying TrackPlayer:', error);
  }
};

