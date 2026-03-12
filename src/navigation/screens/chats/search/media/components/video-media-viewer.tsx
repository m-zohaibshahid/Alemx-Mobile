import React, { useState, useRef, useEffect } from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet, Dimensions, Platform, PermissionsAndroid, Permission } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlurView } from '@react-native-community/blur';
import Slider from '@react-native-community/slider';
import StyledVideo from 'components/styled/video';
import type { VideoRef } from 'react-native-video';
import RNFS from 'react-native-fs';
import { CameraRoll } from '@react-native-camera-roll/camera-roll';
import Share from 'react-native-share';
import { COLORS } from 'lib/colors';
import { showSuccessToast, showErrorToast } from 'lib/utils/toast';
import BackwardIcon from 'assets/svgs/chat/playback.svg';
import ForwardIcon from 'assets/svgs/chat/play_forward.svg';
import PlayIcon from 'assets/svgs/video-play.svg';
import PauseIcon from 'assets/svgs/video-pause.svg';
import VolumeIcon from 'assets/svgs/sound-icon.svg';
import MuteIcon from 'assets/svgs/no-sound-icon.svg';
import FullScreenIcon from 'assets/svgs/chat/full_screen.svg';
import TrashIcon from 'assets/svgs/trash.svg';
import PointsIcon from 'assets/svgs/points.svg';
import ArrowLeftIcon from 'assets/svgs/arrow-left.svg';
import ShareIcon from 'assets/svgs/chat/share_svg.svg';
import ForwardMenuIcon from 'assets/svgs/chat/forward_svg.svg';
import ChatIcon from 'assets/svgs/chat/chat_svg.svg';
import DownloadIcon from 'assets/svgs/download-icon.svg';
import { DeleteMediaModal } from './delete-media-modal';
import type { MediaItem } from './media-grid';
import { CopiedToast } from 'components/chat/molecules/copied-toast';
import { DeleteChatConfirmation } from 'components/chat/molecules/delete-chat-confirmation';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface VideoMediaViewerProps {
  visible: boolean;
  media: MediaItem | null;
  onClose: () => void;
  onForward?: () => void;
  onShowInChat?: () => void;
  onDelete?: () => void;
  chatName?: string;
  date?: string;
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function formatDate(dateString?: string): string {
  if (!dateString) return '14.03.25';
  const date = new Date(dateString);
  const day = date.getDate().toString().padStart(2, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const year = date.getFullYear().toString().slice(-2);
  return `${day}.${month}.${year}`;
}

export function VideoMediaViewer({
  visible,
  media,
  onClose,
  onForward,
  onShowInChat,
  onDelete,
  chatName = 'Marco Bellamy',
  date,
}: VideoMediaViewerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isSeeking, setIsSeeking] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isReady, setIsReady] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const hasAutoPlayedRef = useRef(false);
  const videoRef = useRef<VideoRef>(null);

  const onShowInChatRef = useRef(onShowInChat);
  const onForwardRef = useRef(onForward);
  const onDeleteRef = useRef(onDelete);

  useEffect(() => {
    onShowInChatRef.current = onShowInChat;
    onForwardRef.current = onForward;
    onDeleteRef.current = onDelete;
  }, [onShowInChat, onForward, onDelete]);

  const bufferConfig = React.useMemo(() => ({
    minBufferMs: 500,
    maxBufferMs: 2500,
    bufferForPlaybackMs: 250,
    bufferForPlaybackAfterRebufferMs: 500
  }), []);

  useEffect(() => {
    if (visible && media) {
      setCurrentTime(0);
      setIsPlaying(false);
      setIsMuted(false);
      setDuration(0);
      setIsLoading(true);
      setIsReady(false);
      setShowMenu(false);
      hasAutoPlayedRef.current = false;
    } else if (!visible) {
      setIsPlaying(false);
      setCurrentTime(0);
      setDuration(0);
      setIsLoading(true);
      setIsReady(false);
      setShowMenu(false);
      hasAutoPlayedRef.current = false;
      if (videoRef.current) {
        try {
          videoRef.current.pause();
          videoRef.current.seek(0);
        } catch (error) {
          console.warn('VideoMediaViewer: Error resetting video:', error);
        }
      }
    }
  }, [visible, media]);

  useEffect(() => {
    if (videoRef.current && isReady) {
      try {
        if (isPlaying) {
          videoRef.current.resume();
        } else {
          videoRef.current.pause();
        }
      } catch (error) {
        console.warn('VideoMediaViewer: Error syncing video playback state:', error);
      }
    }
  }, [isPlaying, isReady]);

  if (!media) {
    return (
      <Modal
        visible={false}
        transparent
        animationType="fade"
        onRequestClose={onClose}>
        <SafeAreaView style={styles.container} edges={['top', 'bottom']} />
      </Modal>
    );
  }

  const videoUrl = media.uri;
  let finalUrl = videoUrl;

  if (!finalUrl) {
    console.error('VideoMediaViewer: No valid URL found for media', media);
    return null;
  }

  if (finalUrl && typeof finalUrl === 'string' && !finalUrl.startsWith('http') && !finalUrl.startsWith('file://') && !finalUrl.startsWith('content://')) {
    const cleanUrl = finalUrl.startsWith('/') ? finalUrl.substring(1) : finalUrl;
    finalUrl = `https://dpgpxxmt6druy.cloudfront.net/${cleanUrl}`;
  }

  const posterUrl = media.thumbnail ? (media.thumbnail.startsWith('http') ? media.thumbnail : `https://dpgpxxmt6druy.cloudfront.net/${media.thumbnail.startsWith('/') ? media.thumbnail.substring(1) : media.thumbnail}`) : undefined;

  const handlePlayPause = () => {
    const newPlayingState = !isPlaying;
    setIsPlaying(newPlayingState);

    if (videoRef.current) {
      try {
        if (newPlayingState) {
          videoRef.current.resume();
        } else {
          videoRef.current.pause();
        }
      } catch (error) {
        console.error('VideoMediaViewer: Error controlling video:', error);
      }
    }
  };

  const handleSkip = (seconds: number) => {
    if (videoRef.current) {
      const newTime = Math.max(0, Math.min(duration, currentTime + seconds));
      videoRef.current.seek(newTime);
      setCurrentTime(newTime);
    }
  };

  const handleSeek = (value: number) => {
    if (videoRef.current) {
      setIsSeeking(true);
      videoRef.current.seek(value);
      setCurrentTime(value);
      setTimeout(() => setIsSeeking(false), 200);
    }
  };

  const handleVideoLoad = (data: any) => {
    const videoDuration = data?.duration;
    if (videoDuration && videoDuration > 0) {
      setDuration(videoDuration);
      setIsLoading(false);
    } else if (media?.duration && media.duration > 0) {
      setDuration(media.duration);
      setIsLoading(false);
    } else {
      setIsLoading(false);
    }
  };

  const handleVideoProgress = (data: any) => {
    if (!isSeeking && data?.currentTime !== undefined) {
      setCurrentTime(data.currentTime);
    }
  };

  const handleReadyForDisplay = () => {
    setIsReady(true);
    setIsLoading(false);
    if (!hasAutoPlayedRef.current) {
      hasAutoPlayedRef.current = true;
      setIsPlaying(true);
    }
  };

  const handleLoadStart = () => {
    setIsLoading(true);
    setIsReady(false);
  };

  const handleBuffer = (data: any) => {
    if (data?.isBuffering) {
      setIsLoading(true);
    } else {
      setIsLoading(false);
    }
  };

  const handleSliderValueChange = (value: number) => {
    setCurrentTime(value);
  };

  const handleSliderComplete = (value: number) => {
    if (videoRef.current) {
      videoRef.current.seek(value);
      setCurrentTime(value);
      setIsSeeking(false);
    }
  };

  const handleDelete = () => {
    setIsDeleteModalVisible(true);
  };

  const handleDeleteConfirm = () => {
    if (onDeleteRef.current) {
      onDeleteRef.current();
    }
    setIsDeleteModalVisible(false);
    onClose();
  };

  const handleFullscreen = () => {
    if (videoRef.current) {
      try {
        if (isFullscreen) {
          videoRef.current.dismissFullscreenPlayer();
        } else {
          videoRef.current.presentFullscreenPlayer();
        }
      } catch (error) {
        console.error('VideoMediaViewer: Error toggling fullscreen:', error);
      }
    }
  };

  const hasAndroidPermission = async (): Promise<boolean> => {
    if (Platform.OS !== 'android') {
      return true;
    }

    const checkPermissions = async () => {
      if ((Platform.Version as number) >= 33) {
        const [hasImages, hasVideo] = await Promise.all([
          PermissionsAndroid.check(
            PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES as Permission
          ),
          PermissionsAndroid.check(
            PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO as Permission
          )
        ]);
        return hasImages && hasVideo;
      } else {
        return await PermissionsAndroid.check(
          PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE as Permission
        );
      }
    };

    const hasPermission = await checkPermissions();
    if (hasPermission) return true;

    if ((Platform.Version as number) >= 33) {
      const statuses = await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES as Permission,
        PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO as Permission
      ]);
      return (
        statuses[PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES as Permission] ===
        PermissionsAndroid.RESULTS.GRANTED &&
        statuses[PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO as Permission] ===
        PermissionsAndroid.RESULTS.GRANTED
      );
    } else {
      const status = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE as Permission
      );
      return status === PermissionsAndroid.RESULTS.GRANTED;
    }
  };

  const handleSaveToDevice = async () => {
    if (!media?.uri) {
      showErrorToast('No video URL available');
      setShowMenu(false);
      return;
    }

    try {
      if (Platform.OS === 'android' && !(await hasAndroidPermission())) {
        showErrorToast('Storage permission denied');
        setShowMenu(false);
        return;
      }

      const videoUrl = finalUrl;
      const fileName = videoUrl.split('/').pop() || `video_${Date.now()}.mp4`;
      const cleanFileName = fileName.split('?')[0];
      const extension = cleanFileName.split('.').pop()?.toLowerCase() || 'mp4';

      const videoExtensions = ['mov', 'mp4', 'avi', 'mkv', 'flv', 'MP4'];
      const mediaType: 'photo' | 'video' = videoExtensions.includes(extension) ? 'video' : 'photo';

      const localPath = `${RNFS.TemporaryDirectoryPath}/${cleanFileName}`;

      const downloadResult = await RNFS.downloadFile({
        fromUrl: videoUrl,
        toFile: localPath,
      }).promise;

      if (downloadResult.statusCode !== 200) {
        showErrorToast('Failed to download video');
        setShowMenu(false);
        return;
      }

      await CameraRoll.save(localPath, {
        type: mediaType,
        album: 'AlemX',
      });

      showSuccessToast('Video saved to gallery');
      setShowMenu(false);
    } catch (error) {
      console.error('[VideoViewer] Error saving video to device:', error);
      showErrorToast('Failed to save video');
      setShowMenu(false);
    }
  };

  const handleShowInChat = () => {
    onShowInChatRef.current?.();
    setShowMenu(false);
  };

  const showToastModal = () => {
    setShowToast(true);
    setShowMenu(false);

    setTimeout(() => {
      setShowToast(false);
    }, 2000);
  };

  const handleShare = async () => {
    if (!media?.uri) {
      showErrorToast('No video URL available');
      setShowMenu(false);
      return;
    }

    try {
      setShowMenu(false);

      const videoUrl = finalUrl;
      const fileName = videoUrl.split('/').pop() || `video_${Date.now()}.mp4`;
      const cleanFileName = fileName.split('?')[0];

      const localPath = `${RNFS.TemporaryDirectoryPath}/${Date.now()}_${cleanFileName}`;

      const downloadResult = await RNFS.downloadFile({
        fromUrl: videoUrl,
        toFile: localPath,
      }).promise;

      if (downloadResult.statusCode !== 200) {
        showErrorToast('Failed to download video');
        return;
      }

      const fileUri = Platform.OS === 'ios'
        ? localPath
        : `file://${localPath}`;

      const shareOptions = {
        title: 'Share media',
        url: fileUri,
        type: 'video/mp4',
        message: 'alemx.io',
        subject: 'alemx.io',
      };

      await Share.open(shareOptions);

      setTimeout(async () => {
        try {
          const filePath = fileUri.replace('file://', '');
          if (await RNFS.exists(filePath)) {
            await RNFS.unlink(filePath);
          }
        } catch (error) {
          console.error('[VideoViewer] Error cleaning up temp file:', error);
        }
      }, 5000);
    } catch (error: any) {
      if (error?.message !== 'User did not share') {
        console.error('[VideoViewer] Error sharing video:', error);
        showErrorToast('Failed to share video');
      }
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}>
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <BlurView
          style={StyleSheet.absoluteFill}
          blurType="dark"
          blurAmount={20}
          reducedTransparencyFallbackColor="rgba(0, 0, 0, 0.85)"
        />

        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.backButton} activeOpacity={0.7}>
            <ArrowLeftIcon width={24} height={24} color={COLORS.white} />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerName}>{chatName}</Text>
            <Text style={styles.headerDate}>{formatDate(date)}</Text>
          </View>
          <TouchableOpacity
            style={styles.menuButton}
            activeOpacity={0.7}
            onPress={() => setShowMenu(!showMenu)}>
            <PointsIcon width={24} height={24} color={COLORS.white} />
          </TouchableOpacity>
        </View>

        <View style={styles.videoContainer} pointerEvents="box-none">
          <View style={styles.videoFrame}>
            <StyledVideo
              ref={videoRef}
              source={{ uri: finalUrl }}
              style={styles.media}
              resizeMode="contain"
              repeat={false}
              paused={!isPlaying}
              controls={false}
              volume={isMuted ? 0 : 1}
              muted={isMuted}
              onLoad={handleVideoLoad}
              onLoadStart={handleLoadStart}
              onReadyForDisplay={handleReadyForDisplay}
              onProgress={handleVideoProgress}
              onBuffer={handleBuffer}
              onEnd={() => {
                setIsPlaying(false);
                const finalDuration = duration > 0 ? duration : (media?.duration || 0);
                setCurrentTime(finalDuration);
              }}
              ignoreSilentSwitch="ignore"
              playInBackground={false}
              playWhenInactive={false}
              bufferConfig={bufferConfig}
              maxBitRate={5000000}
              poster={posterUrl}
              onFullscreenPlayerWillPresent={() => setIsFullscreen(true)}
              onFullscreenPlayerDidPresent={() => setIsFullscreen(true)}
              onFullscreenPlayerWillDismiss={() => setIsFullscreen(false)}
              onFullscreenPlayerDidDismiss={() => setIsFullscreen(false)}
              onError={(error) => {
                console.error('VideoMediaViewer: Video error:', error);
                setIsLoading(false);
              }}
            />
          </View>
        </View>

        <View style={styles.videoControls} pointerEvents="box-none">
          <View style={styles.progressContainer}>
            <View style={styles.timeContainer}>
              <Text style={styles.timeText}>
                {formatTime(currentTime)} / {formatTime(duration > 0 ? duration : (media?.duration || 0))}
              </Text>
              <View style={styles.iconRow}>
                <TouchableOpacity onPress={() => setIsMuted(!isMuted)} style={styles.iconButton}>
                  {isMuted ? (
                    <MuteIcon width={20} height={20} color={COLORS.white} />
                  ) : (
                    <VolumeIcon width={20} height={20} color={COLORS.white} />
                  )}
                </TouchableOpacity>
                <TouchableOpacity onPress={handleFullscreen} style={styles.iconButton}>
                  <FullScreenIcon width={20} height={20} color={COLORS.white} />
                </TouchableOpacity>
              </View>
            </View>
            <Slider
              style={styles.slider}
              minimumValue={0}
              maximumValue={duration > 0 ? duration : (media?.duration || 1)}
              value={currentTime}
              onValueChange={handleSliderValueChange}
              onSlidingComplete={handleSliderComplete}
              minimumTrackTintColor={COLORS.white}
              maximumTrackTintColor="rgba(255, 255, 255, 0.3)"
              thumbTintColor="#FF0000"
            />
          </View>

          <View style={styles.controlsRow}>
            <TouchableOpacity onPress={handleDelete} style={styles.controlButton}>
              <TrashIcon width={24} height={24} color={COLORS.white} />
            </TouchableOpacity>
            <View style={styles.centerControls}>
              <TouchableOpacity onPress={() => handleSkip(-10)} style={styles.controlButton}>
                <View style={styles.skipButton}>
                  <BackwardIcon width={28} height={28} color={COLORS.white} />
                </View>
              </TouchableOpacity>
              <TouchableOpacity onPress={handlePlayPause} style={styles.playButton}>
                {isPlaying ? (
                  <PauseIcon width={40} height={40} color={COLORS.white} />
                ) : (
                  <PlayIcon width={40} height={40} color={COLORS.white} />
                )}
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handleSkip(10)} style={styles.controlButton}>
                <View style={styles.skipButton}>
                  <ForwardIcon width={28} height={28} color={COLORS.white} />
                </View>
              </TouchableOpacity>
            </View>
            <TouchableOpacity onPress={onForward} style={styles.controlButton}>
              <ShareIcon width={24} height={24} color={COLORS.white} />
            </TouchableOpacity>
          </View>
        </View>

        {showMenu && (
          <>
            <TouchableOpacity
              style={StyleSheet.absoluteFill}
              activeOpacity={1}
              onPress={() => setShowMenu(false)}
            />
            <View style={styles.menuContainer}>
              <View style={styles.menuPanel} pointerEvents="auto">
                <TouchableOpacity
                  style={styles.menuItem}
                  onPress={showToastModal}
                  activeOpacity={0.7}>
                  <View>
                    <DownloadIcon color={COLORS.white} width={20} height={20} />
                  </View>
                  <Text style={styles.menuText}>Save to device</Text>
                </TouchableOpacity>

                <View style={styles.menuDivider} />

                <TouchableOpacity
                  style={styles.menuItem}
                  onPress={onShowInChat}
                  activeOpacity={0.7}>
                  <View >
                    <ChatIcon color={COLORS.white} width={20} height={20} />
                  </View>
                  <Text style={styles.menuText}>Show in chat</Text>
                </TouchableOpacity>

              </View>
            </View>
          </>
        )}

        <DeleteChatConfirmation
          visible={isDeleteModalVisible}
          onClose={() => setIsDeleteModalVisible(false)}
          onConfirm={handleDeleteConfirm}
          deleteText='Delete for me'
          chatAvatar={media?.thumbnail || media?.uri}
          showHeader={false}
        />

        <View style={styles.toastPosition}>
          <CopiedToast
            visible={showToast}
            width={180}
            height={160}
            text="Saved to device gallery"
            bgColor="rgba(217, 216, 216, 0.76)"
            borderColor="rgba(255, 255, 255, 0.05)"
          />
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Platform.OS === 'ios' ? 'transparent' : 'rgba(0, 0, 0, 0.85)',
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 60 : 12,
    paddingBottom: 12,
    zIndex: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerName: {
    color: COLORS.white,
    fontSize: 16,
    fontFamily: 'Inter',
    fontWeight: '400',
  },
  headerDate: {
    color: COLORS.gray50,
    fontSize: 12,
    fontFamily: 'Inter',
  },
  menuButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoFrame: {
    width: SCREEN_WIDTH,
    maxWidth: '100%',
    aspectRatio: 16 / 9,
    maxHeight: SCREEN_HEIGHT * 0.7,
    borderRadius: 0,
  },
  media: {
    width: '100%',
    height: '100%',
  },
  videoControls: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingBottom: 20,
    paddingHorizontal: 20,
    paddingTop: 16,
    zIndex: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  progressContainer: {
    marginBottom: 20,
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  timeText: {
    color: COLORS.white,
    fontSize: 14,
    fontFamily: 'Inter',
    fontWeight: '400',
  },
  iconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconButton: {
    padding: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  slider: {
    width: '100%',
    height: 4,
  },
  controlsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
  centerControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
  },
  controlButton: {
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playButton: {
    padding: 8,
    marginHorizontal: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  skipButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  skipText: {
    color: COLORS.white,
    fontSize: 12,
    fontFamily: 'Inter',
    fontWeight: '600',
  },
  menuContainer: {
    position: 'absolute',
    top: 120,
    right: 20,
    alignItems: 'flex-end',
    zIndex: 999,
    elevation: 999,
  },
  menuPanel: {
    backgroundColor: 'rgba(47, 49, 66, 1)',
    borderRadius: 16,
    paddingVertical: 4,
    minWidth: 200,
    justifyContent: 'center',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    gap: 12,
    paddingLeft: 16
  },
  menuText: {
    color: COLORS.white,
    fontSize: 15,
    fontFamily: 'Inter',
    fontWeight: '500',
  },
  menuDivider: {
    width: 'auto',
    height: 0.5,
    backgroundColor: COLORS.gray90,
    marginHorizontal: 0,
    alignSelf: 'stretch',
  },
  toastPosition: {
    position: 'absolute',
    bottom: 440,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
});
