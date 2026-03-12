import React from 'react';
import {
  Modal,
  View,
  TouchableOpacity,
  TouchableWithoutFeedback,
  StyleSheet,
  ViewStyle,
  Dimensions
} from 'react-native';

interface SimpleModalProps {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
  containerStyle?: ViewStyle;
  position?: 'top' | 'bottom' | 'center';
  animation?: 'slide' | 'fade' | 'none';
}

const SimpleModal: React.FC<SimpleModalProps> = ({
  visible,
  onClose,
  children,
  containerStyle,
  position = 'bottom',
  animation = 'fade'
}) => {
  const getPositionStyle = (): ViewStyle => {
    switch (position) {
      case 'top':
        return styles.topPosition;
      case 'center':
        return styles.centerPosition;
      case 'bottom':
        return styles.bottomPosition;
      default:
        return styles.bottomPosition;
    }
  };

  const getAnimationType = () => {
    switch (animation) {
      case 'slide':
        return 'slide';
      case 'fade':
        return 'fade';
      case 'none':
        return 'none';
      default:
        return 'fade';
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType={getAnimationType()}
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={[styles.container, getPositionStyle(), containerStyle]}>
              {children}
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center'
  },
  container: {
    backgroundColor: 'green',
    borderRadius: 12,
    padding: 16,
    minWidth: 100,
    maxWidth: Dimensions.get('window').width - 32
  },
  topPosition: {
    position: 'absolute',
    top: 80,
    left: 16,
    right: 16
  },
  centerPosition: {
    position: 'absolute',
    bottom: 180,
    left: 16,
    right: 16
    // transform: [{ translateX: -50 }, { translateY: -50 }],
  },
  bottomPosition: {
    position: 'absolute',
    bottom: 80,
    left: 16,
    right: 16
  }
});

export default SimpleModal;