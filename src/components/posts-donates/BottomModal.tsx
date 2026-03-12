import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { Modal, View, TouchableWithoutFeedback, Animated, Easing, StyleSheet } from 'react-native';

export interface BottomModalRef {
  present: () => void;
  dismiss: () => void;
}

interface BottomModalProps {
  isOpen?: boolean; // controlled mode
  onClose?: () => void;
  onDismiss?: () => void;
  height?: number; // fixed height in px
  width?: number | 'full'; // container width
  cornerRadius?: number;
  backdropOpacity?: number;
  bottomPadding?: number;
  children: React.ReactNode;
}

const BottomModal = forwardRef<BottomModalRef, BottomModalProps>(
  (
    {
      isOpen,
      onClose,
      onDismiss,
      height = 420,
      width = 'full',
      cornerRadius = 16,
      backdropOpacity = 0.5,
      bottomPadding = 12,
      children
    },
    ref
  ) => {
    const [internalVisible, setInternalVisible] = useState<boolean>(Boolean(isOpen));
    const animated = useRef(new Animated.Value(0)).current; // 0 hidden, 1 shown

    const visible = isOpen != null ? Boolean(isOpen) : internalVisible;

    const open = useCallback(() => {
      setInternalVisible(true);
      Animated.timing(animated, {
        toValue: 1,
        duration: 220,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true
      }).start();
    }, [animated]);

    const close = useCallback(() => {
      Animated.timing(animated, {
        toValue: 0,
        duration: 200,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true
      }).start(({ finished }) => {
        if (finished) {
          setInternalVisible(false);
          onClose?.();
          onDismiss?.();
        }
      });
    }, [animated, onClose, onDismiss]);

    useImperativeHandle(ref, () => ({ present: open, dismiss: close }), [open, close]);

    // Sync controlled prop
    useEffect(() => {
      if (isOpen == null) return; // uncontrolled
      if (isOpen) open(); else close();
    }, [isOpen, open, close]);

    const translateY = animated.interpolate({ inputRange: [0, 1], outputRange: [20, 0] });
    const backdropStyles = { opacity: animated.interpolate({ inputRange: [0, 1], outputRange: [0, backdropOpacity] }) };

    const containerWidthStyle = useMemo(() => (
      width === 'full' ? { width: '100%' } : { width }
    ), [width]);

    if (!visible) return null;

    return (
      <Modal transparent visible animationType="none" onRequestClose={close}>
        <View style={styles.root}>
          <TouchableWithoutFeedback onPress={close}>
            <Animated.View style={[styles.backdrop, backdropStyles]} />
          </TouchableWithoutFeedback>

          <Animated.View
            style={[
              styles.panel,
              containerWidthStyle,
              { height, borderTopLeftRadius: cornerRadius, borderTopRightRadius: cornerRadius, marginBottom: bottomPadding, transform: [{ translateY }] }
            ]}
          >
            {children}
          </Animated.View>
        </View>
      </Modal>
    );
  }
);

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: '#000' },
  panel: { alignSelf: 'center', backgroundColor: 'rgba(19, 20, 32, 1)', overflow: 'hidden' }
});

export default BottomModal;


