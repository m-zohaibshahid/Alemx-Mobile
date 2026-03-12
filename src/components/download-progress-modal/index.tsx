import React, { useEffect, memo } from 'react';
import { View, Text, Modal, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

interface DownloadProgressModalProps {
  visible: boolean;
  progress: number; // 0-100
  fileName?: string;
  onCancel?: () => void;
  showCancel?: boolean;
}

const DownloadProgressModal: React.FC<DownloadProgressModalProps> = memo(({
  visible,
  progress,
  fileName,
  onCancel,
  showCancel = true,
}) => {
  const animatedProgress = useSharedValue(0);

  useEffect(() => {
    animatedProgress.value = withTiming(progress, { duration: 200 });
  }, [progress, animatedProgress]);

  const progressBarStyle = useAnimatedStyle(() => {
    return {
      width: `${animatedProgress.value}%`,
    };
  });

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.content}>
            <ActivityIndicator size="large" color="#FF7A00" style={styles.loader} />
            
            <Text style={styles.title}>Downloading...</Text>
            
            {fileName && (
              <Text style={styles.fileName} numberOfLines={1} ellipsizeMode="middle">
                {fileName}
              </Text>
            )}

            <View style={styles.progressContainer}>
              <View style={styles.progressBarBackground}>
                <Animated.View style={[styles.progressBar, progressBarStyle]} />
              </View>
              <Text style={styles.progressText}>{Math.round(progress)}%</Text>
            </View>

            {showCancel && onCancel && (
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={onCancel}
                activeOpacity={0.7}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}, (prevProps, nextProps) => {
  // Only re-render if these props change
  return (
    prevProps.visible === nextProps.visible &&
    Math.floor(prevProps.progress) === Math.floor(nextProps.progress) && // Round to prevent micro-updates
    prevProps.fileName === nextProps.fileName &&
    prevProps.showCancel === nextProps.showCancel
  );
});

DownloadProgressModal.displayName = 'DownloadProgressModal';

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    width: '80%',
    maxWidth: 320,
    backgroundColor: '#1F1F1F',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
  },
  content: {
    width: '100%',
    alignItems: 'center',
  },
  loader: {
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 8,
    textAlign: 'center',
  },
  fileName: {
    fontSize: 14,
    color: '#999999',
    marginBottom: 20,
    textAlign: 'center',
    maxWidth: '100%',
  },
  progressContainer: {
    width: '100%',
    marginBottom: 20,
  },
  progressBarBackground: {
    width: '100%',
    height: 6,
    backgroundColor: '#333333',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#FF7A00',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 14,
    color: '#FFFFFF',
    textAlign: 'center',
    fontWeight: '500',
  },
  cancelButton: {
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 8,
    backgroundColor: '#333333',
  },
  cancelButtonText: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '500',
  },
});

export default DownloadProgressModal;
