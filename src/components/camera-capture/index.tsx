import React, { FC, useEffect, useState, useRef } from 'react';
import { 
  Modal, 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  StatusBar,
  Dimensions,
  Image,
  Alert
} from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Camera, useCameraDevices, useFrameProcessor } from 'react-native-vision-camera';
import RNFS from 'react-native-fs';
import Video from 'react-native-video';
import Slider from '@react-native-community/slider';
import { requestMicroPhonePermission } from 'lib/utils/permissions';

import CloseIcon from 'assets/svgs/close-reels.svg';
import FlashIcon from 'assets/svgs/flash-reels.svg';
import NotFlashIcon from 'assets/svgs/not-flash-reels.svg';
import GridIcon from 'assets/svgs/grid.svg';
import ActiveGridIcon from 'assets/svgs/active-grid.svg';
import GalleryIcon from 'assets/svgs/gallery-story.svg';
import SwitchCameraIcon from 'assets/svgs/switch-camera-reels.svg';

interface CameraCaptureProps {
  visible: boolean;
  onClose: () => void;
  onCapture: (uri: string, type: 'photo' | 'video', metadata?: {
    fileSize?: number;
    duration?: number;
    width?: number;
    height?: number;
    fileName?: string;
  }) => void;
  initialMode?: 'photo' | 'video';
}

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');
const MAX_RECORDING_TIME = 60000; // 1 minute in milliseconds

const formatRecordingTime = (milliseconds: number): string => {
  const limitedTime = Math.min(milliseconds, MAX_RECORDING_TIME);
  const totalSeconds = Math.floor(limitedTime / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
};

const CameraCapture: FC<CameraCaptureProps> = ({
  visible,
  onClose,
  onCapture,
  initialMode = 'photo',
}) => {
  const [mode, setMode] = useState<'photo' | 'video'>(initialMode);
  const [flashMode, setFlashMode] = useState<'off' | 'on'>('off');
  const [cameraType, setCameraType] = useState<'front' | 'back'>('back');
  const [showGrid, setShowGrid] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [capturedMedia, setCapturedMedia] = useState<{
    uri: string;
    type: 'photo' | 'video';
    metadata?: {
      fileSize?: number;
      duration?: number;
      width?: number;
      height?: number;
      fileName?: string;
    };
  } | null>(null);
  
  const cameraRef = useRef<Camera>(null);
  const videoRef = useRef<any>(null);
  const devices = useCameraDevices();
  const device = cameraType === 'back' ? devices.find(d => d.position === 'back') : devices.find(d => d.position === 'front');
  const recordingStartTime = useRef<number | null>(null);
  const recordingInterval = useRef<NodeJS.Timeout | null>(null);
  const isRecordingRef = useRef(false);
  
  // Video playback state
  const [isVideoPlaying, setIsVideoPlaying] = useState(true);
  const [videoCurrentTime, setVideoCurrentTime] = useState(0);
  const [videoDuration, setVideoDuration] = useState(0);

  useEffect(() => {
    if (visible) {
      setMode(initialMode);
      setIsRecording(false);
      setRecordingTime(0);
      setIsCameraReady(false);
      setShowPreview(false);
      setCapturedMedia(null);
      setIsVideoPlaying(true);
      setVideoCurrentTime(0);
      setVideoDuration(0);
      checkCameraPermission();
    }
    return () => {
      if (recordingInterval.current) {
        clearInterval(recordingInterval.current);
      }
    };
  }, [visible, initialMode]);

  const checkCameraPermission = async () => {
    try {
      const cameraPermission = await Camera.requestCameraPermission();
      
      if (cameraPermission === 'granted') {
        setHasPermission(true);
        setIsCameraReady(false);
      } else {
        setHasPermission(false);
      }
    } catch (err) {
      console.warn('Error requesting camera permission:', err);
      setHasPermission(false);
    }
  };

  const handleCapture = async () => {
    if (!cameraRef.current || !isCameraReady) {
      if (mode === 'video' && !isCameraReady) {
        console.log('Camera not ready yet');
      }
      return;
    }

    try {
      if (mode === 'photo') {
        const photo = await cameraRef.current.takePhoto({
          flash: flashMode === 'off' ? 'off' : 'on',
          enableShutterSound: true
        });

        console.log('📸 Photo taken:', photo);

        // Get actual file size from the photo file
        let fileSize = 0;
        try {
          const filePath = photo.path.startsWith('file://') ? photo.path.replace('file://', '') : photo.path;
          const fileStats = await RNFS.stat(filePath);
          fileSize = fileStats.size;
          console.log('✅ Retrieved photo file size:', fileSize, 'bytes');
        } catch (error) {
          console.error('❌ Failed to get photo file size:', error);
          // Estimate based on dimensions (rough estimate)
          fileSize = Math.floor((photo.width * photo.height * 3) / 2);
          console.log('⚠️ Using estimated file size:', fileSize, 'bytes');
        }

          // Ensure we pass a URI with file:// scheme
        const path = photo.path?.startsWith('file://') ? photo.path : `file://${photo.path}`;
        const fileName = `photo_${Date.now()}.jpg`;
        
        onCapture(path, 'photo', {
          fileSize,
          width: photo.width,
          height: photo.height,
          fileName
        });
        
        onClose();
      } else {
        // Video mode
        if (isRecordingRef.current) {
          await stopRecording();
        } else {
          await startRecording();
        }
      }
    } catch (error) {
      console.error('Capture error:', error);
    }
  };

  const startRecording = async () => {
    if (isRecordingRef.current || !cameraRef.current) {
      console.log('⚠️ Cannot start recording:', {
        isRecording: isRecordingRef.current,
        hasCameraRef: !!cameraRef.current
      });
      return;
    }

    if (!device) {
      console.error('❌ No camera device available');
      Alert.alert(
        'Camera Error',
        'No camera device is available. Please check your device settings.',
        [{ text: 'OK' }]
      );
      return;
    }

    try {
      // Request audio permission for video recording
      console.log('🎤 Requesting microphone permission for video recording...');
      const audioPermission = await requestMicroPhonePermission();
      
      if (audioPermission !== 'granted') {
        console.error('❌ Microphone permission not granted:', audioPermission);
        Alert.alert(
          'Microphone Permission Required',
          'Please grant microphone permission to record videos.',
          [{ text: 'OK' }]
        );
        return;
      }

      console.log('✅ Microphone permission granted, starting recording...');
      
      isRecordingRef.current = true;
      setIsRecording(true);
      recordingStartTime.current = Date.now();
      setRecordingTime(0);

      recordingInterval.current = setInterval(() => {
        if (recordingStartTime.current) {
          const elapsed = Date.now() - recordingStartTime.current;
          setRecordingTime(elapsed);

          if (elapsed >= MAX_RECORDING_TIME) {
            stopRecording();
          }
        }
      }, 100);

      console.log('📹 Starting camera recording...');
      cameraRef.current.startRecording({
        flash: flashMode === 'off' ? 'off' : 'on',
        onRecordingFinished: async (video) => {
          console.log('📹 Recording finished:', video);

          // Get actual file size from the video file
          let fileSize = 0;
          try {
            const filePath = video.path.startsWith('file://') ? video.path.replace('file://', '') : video.path;
            const fileStats = await RNFS.stat(filePath);
            fileSize = fileStats.size;
            console.log('✅ Retrieved video file size:', fileSize, 'bytes');
          } catch (error) {
            console.error('❌ Failed to get video file size:', error);
            // Estimate based on duration (rough estimate: 1 second = ~500KB for mobile video)
            fileSize = Math.floor(video.duration * 500 * 1024);
            console.log('⚠️ Using estimated file size:', fileSize, 'bytes');
          }

          const path = video.path?.startsWith('file://') ? video.path : `file://${video.path}`;
          const fileName = `video_${Date.now()}.mp4`;

          // Reset recording state
          isRecordingRef.current = false;
          setIsRecording(false);
          setRecordingTime(0);
          if (recordingInterval.current) {
            clearInterval(recordingInterval.current);
            recordingInterval.current = null;
          }
          recordingStartTime.current = null;
          
          // Call onCapture directly - parent component will handle preview
          onCapture(path, 'video', {
            fileSize,
            duration: video.duration,
            width: video.width,
            height: video.height,
            fileName
          });
          
          onClose();
        },
        onRecordingError: (error) => {
          console.error('❌ Recording error:', error);
          Alert.alert(
            'Recording Error',
            `Failed to record video: ${error.message || 'Unknown error'}`,
            [{ text: 'OK' }]
          );
          isRecordingRef.current = false;
          setIsRecording(false);
          setRecordingTime(0);
          if (recordingInterval.current) {
            clearInterval(recordingInterval.current);
            recordingInterval.current = null;
          }
          recordingStartTime.current = null;
        },
      });
      
      console.log('✅ Recording started successfully');
    } catch (error: any) {
      console.error('❌ Failed to start recording:', error);
      Alert.alert(
        'Recording Failed',
        `Unable to start video recording: ${error.message || 'Unknown error'}`,
        [{ text: 'OK' }]
      );
      isRecordingRef.current = false;
      setIsRecording(false);
      setRecordingTime(0);
      if (recordingInterval.current) {
        clearInterval(recordingInterval.current);
        recordingInterval.current = null;
      }
      recordingStartTime.current = null;
    }
  };

  const stopRecording = async () => {
    if (!isRecordingRef.current || !cameraRef.current) return;

    try {
      setIsRecording(false);
      if (recordingInterval.current) {
        clearInterval(recordingInterval.current);
        recordingInterval.current = null;
      }
      await cameraRef.current.stopRecording();
      isRecordingRef.current = false;
    } catch (error) {
      console.error('Failed to stop recording:', error);
      isRecordingRef.current = false;
      setIsRecording(false);
      setRecordingTime(0);
      if (recordingInterval.current) {
        clearInterval(recordingInterval.current);
        recordingInterval.current = null;
      }
      recordingStartTime.current = null;
    }
  };

  const handleGalleryPress = async () => {
    try {
      const result = await launchImageLibrary({
        mediaType: 'mixed',
        selectionLimit: 1,
        includeBase64: false,
        quality: 1.0,
      });

      if (result.didCancel) {
        console.log('User cancelled gallery');
        return;
      }

      if (result.assets?.[0]) {
        const asset = result.assets[0];
        const isVideo = asset.type?.startsWith('video');
        
        // Get file size - fallback to RNFS if not available from picker
        let fileSize = asset.fileSize ?? 0;
        if (fileSize === 0 && asset.uri) {
          try {
            const filePath = asset.uri.startsWith('file://')
              ? asset.uri.replace('file://', '')
              : asset.uri;
            const fileStats = await RNFS.stat(filePath);
            fileSize = fileStats.size;
            console.log('✅ Retrieved file size from RNFS:', fileSize, 'bytes');
          } catch (error) {
            console.error('❌ Failed to get file size from RNFS:', error);
          }
        }

        // Show preview instead of immediately calling onCapture
        setCapturedMedia({
          uri: asset.uri || '',
          type: isVideo ? 'video' : 'photo',
          metadata: {
            fileSize,
            duration: asset.duration,
            width: asset.width,
            height: asset.height,
            fileName: asset.fileName || (isVideo ? `video_${Date.now()}.mp4` : `photo_${Date.now()}.jpg`)
          }
        });
        setShowPreview(true);
      }
    } catch (error) {
      console.error('Gallery error:', error);
    }
  };

  const handleFlashToggle = () => {
    setFlashMode(prev => prev === 'off' ? 'on' : 'off');
  };

  const handleFlipCamera = () => {
    setCameraType(prev => prev === 'back' ? 'front' : 'back');
  };

  const handleDiscard = () => {
    setShowPreview(false);
    setCapturedMedia(null);
    setIsVideoPlaying(true);
    setVideoCurrentTime(0);
    setVideoDuration(0);
  };

  const handleConfirm = () => {
    if (capturedMedia) {
      onCapture(capturedMedia.uri, capturedMedia.type, capturedMedia.metadata);
      onClose();
    }
  };

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent={true} animationType="slide" onRequestClose={onClose}>
      <StatusBar hidden={true} />
      <SafeAreaView style={styles.modalContainer}>
        {showPreview && capturedMedia ? (
          // Preview Screen - Direct to second step (like image2)
          <View style={styles.previewContainer}>
            {/* Top Controls - Back Button */}
            <View style={styles.previewTopControls}>
              <TouchableOpacity onPress={handleDiscard} style={styles.previewBackButton}>
                <CloseIcon width={28} height={28} />
              </TouchableOpacity>
            </View>
            
            {/* Video Recorded Title */}
            <View style={styles.previewTitleContainer}>
              <Text style={styles.previewTitle}>
                {capturedMedia.type === 'photo' ? 'Photo Captured!' : 'Video Recorded!'}
              </Text>
            </View>
            
            {/* Video Preview Box */}
            <View style={styles.previewBoxContainer}>
              {capturedMedia.type === 'photo' ? (
                <Image
                  source={{ uri: capturedMedia.uri }}
                  style={styles.previewBoxMedia}
                  resizeMode="cover"
                />
              ) : (
                <View style={styles.previewVideoContainer}>
                  <Video
                    ref={videoRef}
                    source={{ uri: capturedMedia.uri }}
                    style={styles.previewBoxMedia}
                    resizeMode="cover"
                    repeat={true}
                    muted={false}
                    paused={!isVideoPlaying}
                    onLoad={(data) => {
                      setVideoDuration(data.duration);
                    }}
                    onProgress={(data) => {
                      setVideoCurrentTime(data.currentTime);
                    }}
                  />
                  {capturedMedia.metadata?.duration && (
                    <Text style={styles.previewDuration}>
                      {formatRecordingTime(capturedMedia.metadata.duration * 1000)}
                    </Text>
                  )}
                </View>
              )}
            </View>
            
            <View style={styles.previewBottomActions}>
              <TouchableOpacity onPress={handleConfirm} style={styles.useVideoButton}>
                <Text style={styles.useVideoButtonText}>
                  Use {capturedMedia.type === 'photo' ? 'Photo' : 'Video'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          // Camera Screen
          <View style={styles.cameraContainer}>
            <View style={styles.cameraWrapper}>
              <View style={styles.cameraPreview}>
                {hasPermission === false ? (
                  <View style={styles.permissionContainer}>
                    <Text style={styles.permissionText}>
                      Camera permission is required to take photos and videos.
                    </Text>
                    <TouchableOpacity onPress={checkCameraPermission} style={styles.permissionButton}>
                      <Text style={styles.permissionButtonText}>Grant Permission</Text>
                    </TouchableOpacity>
                  </View>
                ) : device == null ? (
                  <>
                    {/* Camera Not Available Placeholder */}
                    <View style={styles.cameraPlaceholder}>
                      <Text style={styles.cameraText}>Camera not available</Text>
                    </View>
                    
                    {/* Top Controls Overlay - Still show even when camera unavailable */}
                    <View style={styles.topControls}>
                      {/* Close Button - Left Side */}
                      <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                        <CloseIcon width={28} height={28} />
                      </TouchableOpacity>
                      
                      {/* Right Side Controls */}
                      <View style={styles.topRightControls}>
                        <TouchableOpacity onPress={handleFlashToggle} style={styles.iconButton} disabled>
                          <NotFlashIcon />
                        </TouchableOpacity>
                      </View>
                      <View>
                        <TouchableOpacity onPress={() => setShowGrid(!showGrid)} style={styles.iconButton} disabled>
                          <GridIcon />
                        </TouchableOpacity>
                      </View>
                    </View>

                    <View style={styles.bottomControls}>
                      <View style={styles.bottomLeftControl}>
                        <TouchableOpacity onPress={handleGalleryPress} style={styles.iconButton}>
                          <GalleryIcon width={30} height={30} />
                        </TouchableOpacity>
                      </View>

                      <View style={styles.bottomCenterControl}>
                        {mode === 'video' && (
                          <TouchableOpacity
                            style={[styles.captureButton, styles.captureButtonDisabled]}
                            activeOpacity={0.8}
                            disabled
                          >
                            <View style={styles.captureButtonInner} />
                          </TouchableOpacity>
                        )}

                        {mode === 'photo' && (
                          <TouchableOpacity
                            style={[styles.captureButton, styles.captureButtonDisabled]}
                            activeOpacity={0.8}
                            disabled
                          >
                            <View style={styles.photoButtonInner} />
                          </TouchableOpacity>
                        )}
                      </View>

                      {/* Right Side - Camera Flip (disabled) */}
                      <View style={styles.bottomRightControl}>
                        <TouchableOpacity onPress={handleFlipCamera} style={styles.iconButton} disabled>
                          <SwitchCameraIcon />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </>
                ) : (
                  <>
                    <Camera
                      key={`camera-${hasPermission}-${device?.id || 'no-device'}`}
                      ref={cameraRef}
                      style={styles.camera}
                      device={device}
                      isActive={visible && !showPreview && hasPermission === true}
                      photo={true}
                      video={true}
                      audio={mode === 'video'}
                      torch={flashMode === 'on' ? 'on' : 'off'}
                      onInitialized={() => {
                        console.log('✅ Camera initialized');
                        setIsCameraReady(true);
                      }}
                      onError={(error) => {
                        console.error('❌ Camera error:', error);
                        setIsCameraReady(false);
                      }}
                    />
                    
                    {/* Top Controls Overlay */}
                    <View style={styles.topControls}>
                      {/* Close Button - Left Side */}
                      <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                        <CloseIcon width={28} height={28} />
                      </TouchableOpacity>
                      
                      {/* Right Side Controls */}
                      <View style={styles.topRightControls}>
                        
                          <TouchableOpacity onPress={handleFlashToggle} style={styles.iconButton}>
                            {flashMode === 'on' ? <FlashIcon /> : <NotFlashIcon />}
                          </TouchableOpacity>
                       
                      </View>
                      <View>
                      <TouchableOpacity onPress={() => setShowGrid(!showGrid)} style={styles.iconButton}>
                          {showGrid ? <ActiveGridIcon /> : <GridIcon />}
                        </TouchableOpacity>
                      </View>
                        
                        
                    </View>
                    
                    {/* Grid Overlay */}
                    {showGrid && (
                      <View style={styles.gridOverlay} pointerEvents="none">
                        <View style={[styles.gridLine, { top: '33%' }]} />
                        <View style={[styles.gridLine, { top: '66%' }]} />
                        <View style={[styles.gridLineVertical, { left: '33%' }]} />
                        <View style={[styles.gridLineVertical, { left: '66%' }]} />
                      </View>
                    )}

                    {/* Bottom Controls */}
                    <View style={styles.bottomControls}>
                      {/* Left Side - Gallery or Recording Time */}
                      <View style={styles.bottomLeftControl}>
                        {isRecording ? (
                          <View style={styles.recordingTimeDisplay}>
                            <Text style={styles.recordingTimeLarge}>
                              {formatRecordingTime(recordingTime)}/1:00
                            </Text>
                          </View>
                        ) : (
                          <TouchableOpacity onPress={handleGalleryPress} style={styles.iconButton}>
                            <GalleryIcon width={30} height={30} />
                          </TouchableOpacity>
                        )}
                      </View>

                      {/* Center - Capture/Recording Button */}
                      <View style={styles.bottomCenterControl}>
                        {mode === 'video' && (
                          <TouchableOpacity
                            onPress={handleCapture}
                            style={styles.captureButton}
                            activeOpacity={0.8}
                          >
                            <View style={[styles.captureButtonInner, isRecording && styles.recordingInner]} />
                          </TouchableOpacity>
                        )}

                        {mode === 'photo' && (
                          <TouchableOpacity
                            onPress={handleCapture}
                            style={styles.captureButton}
                            activeOpacity={0.8}
                          >
                            <View style={styles.photoButtonInner} />
                          </TouchableOpacity>
                        )}
                      </View>

                      {/* Right Side - Camera Flip */}
                      <View style={styles.bottomRightControl}>
                        <TouchableOpacity onPress={handleFlipCamera} style={styles.iconButton}>
                          <SwitchCameraIcon />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </>
                )}
              </View>
            </View>

            {/* Mode Selector */}
            <View style={styles.modeSelector}>
              <TouchableOpacity
                onPress={() => setMode('video')}
                style={[styles.modeButton, mode === 'video' && styles.activeModeButton]}
              >
                <Text style={[styles.modeText, mode === 'video' && styles.activeModeText]}>
                  VIDEO
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                onPress={() => setMode('photo')}
                style={[styles.modeButton, mode === 'photo' && styles.activeModeButton]}
              >
                <Text style={[styles.modeText, mode === 'photo' && styles.activeModeText]}>
                  PHOTO
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: '#000000',
  },
  // Preview Styles
  previewContainer: {
    flex: 1,
    backgroundColor: '#000000',
  },
  previewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    zIndex: 10,
  },
  headerButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  headerButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  confirmButton: {
    backgroundColor: '#b52a41',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
  },
  confirmButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  previewMediaContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000000',
  },
  previewMedia: {
    width: '100%',
    height: '100%',
  },
  previewTitleContainer: {
    paddingTop: 40,
    paddingBottom: 30,
    alignItems: 'center',
  },
  previewTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
  },
  previewBoxContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  previewVideoContainer: {
    width: '100%',
    aspectRatio: 16 / 9,
    maxHeight: 400,
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  previewBoxMedia: {
    width: '100%',
    height: '100%',
  },
  previewDuration: {
    position: 'absolute',
    bottom: 12,
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  previewTopControls: {
    position: 'absolute',
    top: 16,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingHorizontal: 17,
    zIndex: 10,
  },
  previewBackButton: {
    padding: 5,
    zIndex: 15,
  },
  previewBottomActions: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  useVideoButton: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 200,
  },
  useVideoButtonText: {
    color: '#000000',
    fontSize: 16,
    fontWeight: '600',
  },
  // Camera Styles
  cameraContainer: {
    flex: 1,
  },
  cameraWrapper: {
    flex: 1,
    position: 'relative',
  },
  cameraPreview: {
    flex: 1,
    backgroundColor: '#1a1a1a',
    borderRadius: 24,
    overflow: 'hidden',
    position: 'relative',
  },
  camera: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  cameraPlaceholder: {
    flex: 1,
    backgroundColor: '#1a1a1a',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 24,
  },
  cameraText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '500',
    textAlign: 'center',
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  permissionText: {
    color: '#FFFFFF',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
  },
  permissionButton: {
    backgroundColor: '#b52a41',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  permissionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  // Top Controls
  topControls: {
    position: 'absolute',
    top: 16,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 17,
    zIndex: 10,
  },
  closeButton: {
    padding: 5,
    zIndex: 15,
  },
  topRightControls: {
    // flexDirection: 'row',
    // alignItems: 'flex-start',
    // gap: 8,
  },
  iconButton: {
    padding: 5,
  },
  // Grid Overlay
  gridOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 10,
  },
  gridLine: {
    position: 'absolute',
    width: '100%',
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
  },
  gridLineVertical: {
    position: 'absolute',
    width: 1,
    height: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
  },
  // Bottom Controls
  bottomControls: {
    position: 'absolute',
    bottom: 24,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    zIndex: 10,
  },
  bottomLeftControl: {
    flex: 1,
    alignItems: 'flex-start',
  },
  bottomCenterControl: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomRightControl: {
    flex: 1,
    alignItems: 'flex-end',
  },
  recordingTimeDisplay: {
    justifyContent: 'center',
  },
  recordingTimeLarge: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'normal',
    fontFamily: 'Inter',
  },
  captureButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 4,
    borderColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 6,
  },
  captureButtonInner: {
    width: '100%',
    height: '100%',
    backgroundColor: '#b52a41',
    borderRadius: 30,
  },
  recordingInner: {
    borderRadius: 6,
    width: '50%',
    height: '50%',
    backgroundColor: '#b52a41',
    justifyContent: 'center',
    alignItems: 'center',
   
  },
  photoButtonInner: {
    width: '100%',
    height: '100%',
    backgroundColor: '#FFFFFF99',
    borderRadius: 30,
    padding: 6,
  },
  captureButtonDisabled: {
    opacity: 0.5,
  },
  // Recording Time Display
  recordingTimeContainer: {
    position: 'absolute',
    top: 72, // Moved below the close button
    left: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    zIndex: 15,
  },
  recordingTimeText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'normal',
    fontFamily: 'Inter',
  },
  recordingTimeTextWarning: {
    color: '#FF0000',
  },
  warningIcon: {
    marginLeft: 4,
    fontSize: 13,
  },
  // Mode Selector
  modeSelector: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 14,
    marginBottom: 10,
  },
  modeButton: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 12,
    marginHorizontal: 2,
  },
  activeModeButton: {
    backgroundColor: '#FFFFFF1A', // blue-2
  },
  modeText: {
    fontSize: 13,
    fontWeight: '600',
    fontFamily: 'Inter',
    color: '#FFFFFF',
  },
  activeModeText: {
    color: '#FCD34D', // yellow-4
  },
});

export default CameraCapture;