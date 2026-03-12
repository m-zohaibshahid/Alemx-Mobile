import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { COLORS } from 'lib/colors';
import DeleteIcon from 'assets/svgs/delete-chat.svg';
import ShareIcon from 'assets/svgs/share.svg';
import ForwardIcon from 'assets/svgs/forward.svg';

interface SelectionActionBarProps {
  onDelete: () => void;
  onShare: () => void;
  onForward: () => void;
}

export function SelectionActionBar({ onDelete, onShare, onForward }: SelectionActionBarProps) {
  return (
    <View
      className="flex-row justify-between items-center px-4 py-4 border-t border-white/10"
      style={{ backgroundColor: COLORS.bottomSheetBg }}
    >
      <TouchableOpacity onPress={onDelete} activeOpacity={0.7}>
        <DeleteIcon width={24} height={24} color="white" />
      </TouchableOpacity>
      <TouchableOpacity onPress={onShare} activeOpacity={0.7} className="w-12 h-12 justify-center items-center">
        <ShareIcon width={24} height={24} />
      </TouchableOpacity>
      <TouchableOpacity onPress={onForward} activeOpacity={0.7} className="w-12 h-12 justify-center items-center">
        <ForwardIcon width={24} height={24} />
      </TouchableOpacity>
    </View>
  );
}
