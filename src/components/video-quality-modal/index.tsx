import React from 'react';
import PopoverMenuModal, { PopoverMenuItem } from 'components/popover-menu-modal';
import HqIcon from 'assets/svgs/hq.svg';
import CloseIcon from 'assets/svgs/close.svg';
import Video, { VideoRef } from 'react-native-video';

interface ExtendedVideoRef extends VideoRef {
  seek(time: number): void;
  setSelectedVideoTrack?(type: 'resolution' | 'auto', value?: number): void;
  _player?: {
    getCurrentTime(): number;
    getVideoInfo?(): {
      naturalSize?: {
        width: number;
        height: number;
      };
      bitrate?: number;
    };
  };
}

interface VideoQualityModalProps {
  isVisible: boolean;
  onClose: () => void;
  onQualitySelect: (quality: string) => void;
  selectedQuality: string;
  actualQuality: string;  
  videoRef: React.RefObject<ExtendedVideoRef | null>;
  videoUrl: string;
}


export const QUALITY_BITRATES = {
  'Auto': 0,        
  '1080p': 5000000,  
  '720p': 2500000,   
  '480p': 1000000,   
  '360p': 500000,   
  '144p': 250000 
} as const;

const VideoQualityModal: React.FC<VideoQualityModalProps> = ({
  isVisible,
  onClose,
  onQualitySelect,
  selectedQuality,
  actualQuality,
  videoRef,
  videoUrl
}) => {
 
  const isHLS = videoUrl.endsWith('.m3u8');

  const handleQualitySelect = (quality: string) => {
    // Request parent to update selected quality (parent will handle keeping playback position)
    try {
      onQualitySelect(quality);
    } catch (e) {
      console.warn('Quality change request failed:', e);
    }
    onClose();
  };

  const menuItems: PopoverMenuItem[] = [
    ...Object.keys(QUALITY_BITRATES).map(quality => ({
      icon: <HqIcon color='#FFFFFF' />,
      text: quality,
      textColor: '#FFFFFF',
      showIndicator: actualQuality === quality,
      onPress: () => handleQualitySelect(quality)
    })),
    {
      icon: <CloseIcon color='#FF8000' />,
      text: 'Cancel',
      textColor: '#FF8000',
      onPress: onClose
    }
  ];

  return (
    <PopoverMenuModal
      visible={isVisible}
      onClose={onClose}
      items={menuItems}
      anchor={{ top: 58, right: 12 }}
      backgroundColor="#2b3136"
    />
  );
};

export default VideoQualityModal;