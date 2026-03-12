import React from 'react';
import PopoverMenuModal, { PopoverMenuItem } from 'components/popover-menu-modal';
import PostsPlaybackSpeed from 'assets/svgs/postsPlaybackSpeed.svg';
import CloseIcon from 'assets/svgs/close.svg';
import Checkmark from 'assets/svgs/checkmark.svg';

interface PlaybackSpeedModalProps {
  isVisible: boolean;
  onClose: () => void;
  onSpeedSelect: (speed: string) => void;
  selectedSpeed: string;
}

const SPEEDS = ['0.25x','0.50x','0.75x','Default','1.25x','1.50x','1.75x','2.0x'] as const;

const PlaybackSpeedModal: React.FC<PlaybackSpeedModalProps> = ({
  isVisible,
  onClose,
  onSpeedSelect,
  selectedSpeed
}) => {
  const menuItems: PopoverMenuItem[] = [
    ...SPEEDS.map(speed => ({
      icon: selectedSpeed === speed ? <Checkmark color='#FFFFFF' /> : <PostsPlaybackSpeed color='#FFFFFF' />,
      text: speed,
      textColor: '#FFFFFF',
      showIndicator: false,
      onPress: () => {
        onSpeedSelect(speed);
        onClose();
      }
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

export default PlaybackSpeedModal;
