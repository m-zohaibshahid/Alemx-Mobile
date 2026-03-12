import { StyleSheet, TouchableOpacity, View } from "react-native";
import PlayVoiceIcon from 'assets/svgs/search-feed/reels-play.svg';
import PauseVoiceIcon from 'assets/svgs/pause-reels.svg';
import PlayBackSpeedIcon from 'assets/svgs/play-back-speed.svg';
import CloseIcon from 'assets/svgs/close-reels.svg';
import { COLORS } from "lib/colors";
import TextPrimary from "components/typography/text-primary";
import TextSecondary from "components/typography/text-secondary";
import TrackPlayer, { Event, useProgress, useTrackPlayerEvents } from "react-native-track-player";
import { useEffect, useState } from "react";

interface ShowVoiceMessageProps {
  name: string;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onClose: () => void;
}

export function ShowVoiceMessage ({
  name,
  isPlaying,
  onTogglePlay,
  onClose,
}: ShowVoiceMessageProps) {
  const { position, duration } = useProgress(200);
  const [speed, setSpeed] = useState(1);
  const [progressPercent, setProgressPercent] = useState(0);
  const [hasCompleted, setHasCompleted] = useState(false);

  useEffect(() => {
    if (duration > 0) {
      const percent = (position / duration) * 100;
      setProgressPercent(percent);

      if (percent >= 100 && !hasCompleted && isPlaying) {
        setHasCompleted(true);
        setProgressPercent(0);

        setTimeout(async () => {
          try {
            await TrackPlayer.seekTo(0);
          } catch (error) {
            console.log("Error seeking to start after completion:", error);
          }
        }, 100);
      }
    } else {
      setProgressPercent(0);
    }
  }, [position, duration, isPlaying, hasCompleted]);

  useTrackPlayerEvents([Event.PlaybackQueueEnded, Event.PlaybackError], async (event) => {
    if (event.type === Event.PlaybackQueueEnded) {
      setProgressPercent(0);
      setHasCompleted(true);

      try {
        await TrackPlayer.seekTo(0);
      } catch (error) {
        console.log("Error seeking to start on playback ended:", error);
      }
    }
  });

  const toggleSpeed = async () => {
    const newSpeed = speed === 1 ? 1.5 : speed === 1.5 ? 2 : 1;
    await TrackPlayer.setRate(newSpeed);
    setSpeed(newSpeed);
  };

  const handlePlayPress = async () => {
    if (hasCompleted) {
      try {
        await TrackPlayer.seekTo(0);
        setHasCompleted(false);
        setProgressPercent(0);
      } catch (error) {
        console.log("Error seeking to start on play press:", error);
      }
    }
    onTogglePlay();
  };

  return (
    <View style={styles.container}>
      <View style={styles.progressBarBackground}>
        <View style={[styles.progressBarFill, { width: `${progressPercent}%` }]} />
      </View>
      <TouchableOpacity onPress={handlePlayPress}>
        {isPlaying ? (
          <PauseVoiceIcon width={13} height={13} />
        ) : (
          <PlayVoiceIcon width={13} height={13} />
        )}
      </TouchableOpacity>

      <View style={styles.textContainer}>
        <TextPrimary className="text-sm">{name}</TextPrimary>
        <TextSecondary className="text-xs">Voice message</TextSecondary>
      </View>

      <View style={styles.iconContainer}>
        <TouchableOpacity
          onPress={toggleSpeed}
          style={styles.speedWrapper}
        >
          <PlayBackSpeedIcon width={24} height={24} />
          <TextPrimary style={styles.speedText}>{speed}X</TextPrimary>
        </TouchableOpacity>
        <TouchableOpacity onPress={onClose}>
          <CloseIcon width={20} height={20} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    flexDirection: 'row',
    paddingHorizontal: 13,
    paddingVertical: 6,
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.black65,
    borderBottomWidth: 0.5,
    borderColor: COLORS.brdrPrimaryLm,
  },
  textContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  progressBarBackground: {
    position: 'absolute',
    bottom: 0.01,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: 'transparent',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: 1,
    backgroundColor: COLORS.white,
  },
  speedWrapper: {
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  speedText: {
    position: 'absolute',
    fontSize: 8,
  },
});
