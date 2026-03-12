import React from 'react';
import { Modal, TouchableOpacity, View } from 'react-native';

type Anchor = { x: number; y: number; width: number; height: number };

type PopoverMenuProps = {
  visible: boolean;
  onClose: () => void;
  anchor: Anchor | null;
  width?: number;
  children: React.ReactNode;
};

function PopoverMenu({ visible, onClose, anchor, width = 220, children }: PopoverMenuProps) {
  if (!visible || !anchor) return null;

  const top = anchor.y + anchor.height + 8;
  // Try to align center-ish under the anchor; callers can tweak via width prop
  const left = Math.max(12, anchor.x + anchor.width / 2 - width / 2);

  return (
    <Modal transparent visible onRequestClose={onClose} animationType="fade">
      {/* backdrop */}
      <TouchableOpacity
        activeOpacity={1}
        onPress={onClose}
        style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
      />
      {/* popover container */}
      <View
        style={{ position: 'absolute', top, left, width }}
        pointerEvents="box-none"
      >
        <View
          className='bg-blue-1 border border-blue-2 rounded-xl'
          style={{ overflow: 'hidden' }}
        >
          {children}
        </View>
      </View>
    </Modal>
  );
}

export default PopoverMenu;


