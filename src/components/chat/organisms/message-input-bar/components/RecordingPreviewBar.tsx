import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import TextPrimary from 'components/typography/text-primary';
import PauseIcon from 'assets/svgs/pause.svg';
import PlayIcon from 'assets/svgs/voice-play-icon.svg';
import { Waveform, type IWaveformRef } from '@simform_solutions/react-native-audio-waveform';
import type { PlayerState } from '@simform_solutions/react-native-audio-waveform';

interface RecordingPreviewBarProps {
  recordingTime: number;
  recordingPath: string | null;
  isPlayingAudio: boolean;
  formattedTime: string;
  waveformRef?: React.RefObject<IWaveformRef | null>;
  onPlayPause: () => void;
  onPlaybackStateChange?: (state: PlayerState) => void;
  onWaveformLoadState?: (loaded: boolean) => void;
}

export function RecordingPreviewBar({
  recordingTime,
  recordingPath,
  isPlayingAudio,
  formattedTime,
  waveformRef,
  onPlayPause,
  onPlaybackStateChange,
  onWaveformLoadState,
}: RecordingPreviewBarProps) {
  return (
    <View className="flex-1 flex-row items-center bg-white/5 rounded-[20px] px-3 mr-2">
      <TouchableOpacity
        onPress={onPlayPause}
        className="w-5 h-5 rounded-full justify-center items-center mr-2"
        activeOpacity={0.7}
      >
        {isPlayingAudio ? (
          <PauseIcon width={18} height={18} color="white" />
        ) : (
          <PlayIcon width={18} height={18} color="white" />
        )}
      </TouchableOpacity>

      {recordingPath ? (
        <View className="flex-1 h-10 mx-2 justify-center overflow-hidden">
          <Waveform
            ref={waveformRef}
            mode="static"
            path={recordingPath}
            candleSpace={1.5}
            candleWidth={3}
            candleHeightScale={12}
            scrubColor="rgba(255,255,255,0.9)"
            waveColor="#FFFFFF1A"
            containerStyle={{ height: 40, width: '100%' }}
            onPlayerStateChange={(playerState) => {
              onPlaybackStateChange?.(playerState);
            }}
            onChangeWaveformLoadState={(loaded) => {
              onWaveformLoadState?.(loaded);
            }}
          />
        </View>
      ) : (
        <View className="flex-1 mx-2 h-10" />
      )}
      <TextPrimary className="text-sm text-white font-regular ml-3">
        {formattedTime}
      </TextPrimary>
    </View>
  );
}
