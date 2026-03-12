import React, { useCallback, useContext, useMemo, useRef, useState, useEffect, useLayoutEffect } from 'react';
import { Pressable, Text, TouchableOpacity, View, Modal, Image, StyleSheet, Dimensions, Animated, StatusBar, InteractionManager, GestureResponderEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { isVideo } from 'lib/utils/is-video';
import { Platform } from 'react-native';
import { useDownloadToDeviceWithProgress } from 'hooks/useDownloadToDeviceWithProgress';
import VideoQualityModal from 'components/video-quality-modal';
import PlaybackSpeedModal from 'components/playback-speed-modal';
import { VideoRef } from 'react-native-video';
import { QUALITY_BITRATES } from 'components/video-quality-modal';
import DownloadIcon from 'assets/svgs/download.svg';
import CopyIcon from 'assets/svgs/copyLinkIcon.svg';
import Clipboard from '@react-native-clipboard/clipboard';
import { User } from 'types/base/User';
import { useNavigation } from '@react-navigation/native';
import useUser from 'store/user';
import IconButton from 'components/icon-button';
import BackIcon from 'assets/svgs/backArrowIcon.svg';
import PointsIcon from 'assets/svgs/points.svg';
import { PopoverMenuItem } from 'components/popover-menu-modal';
import FlagIcon from 'assets/svgs/ReportIcon.svg';
import HqIcon from 'assets/svgs/VideoQualityIcon.svg';
import PostsPlaybackSpeed from 'assets/svgs/postsPlaybackSpeed.svg'
import ShareStoryIcon from 'assets/svgs/addToStoryIcon.svg';
import { useAppToast } from 'wallet/common/components/AppToast/useAppToast';
import { CameraRoll } from '@react-native-camera-roll/camera-roll';
import VideoPostModal from 'components/video-post-modal';
import ReanimatedCarousel from 'react-native-reanimated-carousel';
import StyledVideo from 'components/styled/video';
import DownloadProgressModal from 'components/modals/download-progress';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface ViewMediaPopupProps {
  isOpen: boolean;
  setIsOpen: () => void;
  media: string | string[]; // ✅ Support both single media and array
  initialIndex?: number; // ✅ Initial index for carousel
  isPost: boolean;
  user: User;
  onReport?: (reason: string) => void;
  onDownload?: (media: string) => Promise<void> | void;
  onCopy?: (media: string) => void;
  forceShowHeaderIOS?: boolean;
}

function ViewMediaPopup({
  isOpen,
  setIsOpen,
  media,
  initialIndex = 0,
  user,
  isPost,
  onReport,
  onDownload,
  onCopy,
  forceShowHeaderIOS
}: ViewMediaPopupProps) { // Use common download functionality
  const { 
    download, 
    isDownloading, 
    progress, 
    currentFileName,
    thumbnailUrl: hookThumbnailUrl,
    cancelDownload 
  } = useDownloadToDeviceWithProgress();

  const [menuVisible, setMenuVisible] = useState(false);
  const [videoQualityVisible, setVideoQualityVisible] = useState(false);
  const [playbackSpeedVisible, setPlaybackSpeedVisible] = useState(false);
  const [selectedQuality, setSelectedQuality] = useState('Auto');
  const [selectedPlaybackSpeed, setSelectedPlaybackSpeed] = useState('Default');
  const [actualQuality, setActualQuality] = useState('Auto');
  const [currentQualityInfo, setCurrentQualityInfo] = useState<{ width?: number; height?: number; bitrate?: number }>({});
  const [headerVisible, setHeaderVisible] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [activeCarouselIndex, setActiveCarouselIndex] = useState(0); // ✅ Track which carousel item is currently in view

  const {showSuccess, showError } = useAppToast();

  useEffect(() => {
    if (isOpen) {
      setCurrentIndex(initialIndex);
      setActiveCarouselIndex(initialIndex); // Start from the clicked image
    }
  }, [isOpen, initialIndex]);
  const carouselRef = useRef<any>(null);
  const videoRef = useRef<VideoRef>(null!);
  const videoRefsMap = useRef<Map<string, VideoRef>>(new Map()); // ✅ Map to store refs for each video URL
  const headerRef = useRef<View>(null);

  // ✅ Animated values for fade in/out
  const headerOpacity = useRef(new Animated.Value(1)).current;
  const counterOpacity = useRef(new Animated.Value(1)).current;
  const statusBarHidden = useRef(false);
  const headerHeight = useRef<number>(0);

  const originalMediaArray = useMemo(() => {
    return Array.isArray(media) ? media : [media];
  }, [media]);

  const mediaArray = useMemo(() => {
    return originalMediaArray;
  }, [originalMediaArray]);

  const currentMedia = useMemo(() => {
    return mediaArray[activeCarouselIndex] || '';
  }, [mediaArray, activeCarouselIndex]);

  const mediaIsVideo = useMemo(() => isVideo(currentMedia), [currentMedia]);
  const navigation = useNavigation();
  const ownUser = useUser(state => state.user);
  const insets = useSafeAreaInsets();
  const hideTimer = useRef<NodeJS.Timeout | null>(null);

  const AUTO_HIDE_DELAY = 5000; // 5 seconds





  // ⚡ Low-latency buffer config so video starts as quickly as possible
  const lowLatencyBufferConfig = useMemo(
    () => ({
      minBufferMs: 1500,
      maxBufferMs: 3000,
      bufferForPlaybackMs: 500,
      bufferForPlaybackAfterRebufferMs: 1000
    }),
    []
  );

  const [isVideoReady, setIsVideoReady] = useState(false);

  // Reset ready state when active item changes
  useEffect(() => {
    setIsVideoReady(false);
  }, [activeCarouselIndex]);


  const playbackRate = useMemo(
    () => (selectedPlaybackSpeed === 'Default' ? 1 : parseFloat(selectedPlaybackSpeed)),
    [selectedPlaybackSpeed]
  );

  const selectedTrack = useMemo(
    () => {
      const track = selectedQuality === 'Auto'
        ? { type: 'auto' }
        : { type: 'resolution', value: selectedQuality.replace('p', '') };
      console.log('[ViewMediaPopup] Selected track calculated:', track, 'for quality:', selectedQuality);
      return track;
    },
    [selectedQuality]
  );

  const maxBitRate = useMemo(
    () => {
      const bitrate = selectedQuality === 'Auto'
        ? undefined
        : QUALITY_BITRATES[selectedQuality as keyof typeof QUALITY_BITRATES];
      console.log('[ViewMediaPopup] Max bitrate calculated:', bitrate, 'for quality:', selectedQuality);
      return bitrate;
    },
    [selectedQuality]
  );

  const handleVideoBandwidthUpdate = useCallback((data: { bitrate: number }) => {
    if (data.bitrate > 0) {
      setCurrentQualityInfo(prev => ({
        ...prev,
        bitrate: data.bitrate
      }));
    }
  }, []);

  const handleVideoProgress = useCallback((_: { currentTime: number }) => {
    if (!videoRef.current) return;

    try {
      const player = (videoRef.current as any)?._player;
      const info = player?.getVideoInfo?.() || {};
      const { naturalSize = {}, bitrate } = info;
      const { width, height } = naturalSize;

      if (width && height) {
        const previousHeight = currentQualityInfo.height || 0;
        const previousBitrate = currentQualityInfo.bitrate || 0;
        const heightDiff = Math.abs(previousHeight - height);
        const bitrateDiff = Math.abs(previousBitrate - (bitrate || 0));

        if (heightDiff > 10 || bitrateDiff > 100000) {
          setCurrentQualityInfo({
            width,
            height,
            bitrate
          });

          const newQuality =
            height >= 1080
              ? '1080p'
              : height >= 720
                ? '720p'
                : height >= 480
                  ? '480p'
                  : height >= 360
                    ? '360p'
                    : '144p';

          if (newQuality !== actualQuality) {
            setActualQuality(newQuality);
            showSuccess(`Video quality: ${newQuality}`);
          }
        }
      }
    } catch (e) {
      // ignore player info errors
    }
  }, [actualQuality, currentQualityInfo.bitrate, currentQualityInfo.height, showSuccess]);

  const handleVideoLoad = useCallback((data: any) => {
    const naturalSize = data?.naturalSize || {};
    const bitrate = data?.bitrate;

    setCurrentQualityInfo({
      width: naturalSize.width,
      height: naturalSize.height,
      bitrate
    });

    const height = naturalSize.height || 0;
    const newQuality =
      height >= 1080
        ? '1080p'
        : height >= 720
          ? '720p'
          : height >= 480
            ? '480p'
            : height >= 360
              ? '360p'
              : '144p';

    setActualQuality(newQuality);
  }, []);
  function handleRedirectToProfile() {
    setIsOpen();

    if (ownUser?.user_id === user?.user_id) {
      navigation.navigate('MyProfile', {
        screen: 'Profile',
        params: { sentContactEmail: false }
      });
    } else {
      navigation.navigate('PublicProfile', {
        screen: 'Profile',
        params: {
          id: user?.user_id
        }
      });
    }
  }

  const shouldShowHeader =
    isPost || (Platform.OS === 'ios' && forceShowHeaderIOS);

  const headerContentHeight = useMemo(() => {
    return Math.max(SCREEN_HEIGHT * 0.055, 44); 
  }, []);

  const fixedHeaderHeight = useMemo(() => {

    const paddingTop = 10;
    const paddingBottom = 12;
    const totalContentHeight = headerContentHeight + paddingTop + paddingBottom;
    return insets.top + totalContentHeight;
  }, [insets.top, headerContentHeight]);


  useLayoutEffect(() => {
    if (isOpen && shouldShowHeader) {
      setHeaderVisible(true);
      headerOpacity.setValue(1);
      counterOpacity.setValue(1);
      if (Platform.OS === 'ios') {
        StatusBar.setHidden(false, 'fade');
      }
      statusBarHidden.current = false;
    }
  }, [isOpen, shouldShowHeader, currentIndex]);

  useLayoutEffect(() => {
    if (isOpen && shouldShowHeader && mediaArray.length > 1) {
      setHeaderVisible(true);
      headerOpacity.setValue(1);
      counterOpacity.setValue(1);
    }
  }, [isOpen, shouldShowHeader, currentIndex, mediaArray.length]);

  const handleHeaderLayout = useCallback((event: any) => {
    const { height } = event.nativeEvent.layout;
    if (height > 0 && headerHeight.current === 0) {
      headerHeight.current = height;
    }
  }, []);

  const handleMenuOpen = useCallback(() => {
    setMenuVisible(true);
  }, []);

  const handleMenuClose = useCallback(() => {
    setMenuVisible(false);
  }, []);

  const clearHideTimer = useCallback(() => {
    if (hideTimer.current) {
      clearTimeout(hideTimer.current);
      hideTimer.current = null;
    }
  }, []);

  // ✅ Animate UI fade out
  const fadeOutUI = useCallback(() => {
    Animated.parallel([
      Animated.timing(headerOpacity, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(counterOpacity, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setHeaderVisible(false);
      if (Platform.OS === 'ios') {
        StatusBar.setHidden(true, 'fade');
      }
      statusBarHidden.current = true;
    });
  }, [headerOpacity, counterOpacity]);

  // ✅ Animate UI fade in
  const fadeInUI = useCallback(() => {
    setHeaderVisible(true);
    if (Platform.OS === 'ios') {
      StatusBar.setHidden(false, 'fade');
    }
    statusBarHidden.current = false;
    // If already at full opacity, skip animation to prevent jerking
    headerOpacity.stopAnimation((value) => {
      if (value < 1) {
        Animated.parallel([
          Animated.timing(headerOpacity, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(counterOpacity, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
        ]).start();
      } else {
        // Already at full opacity, just ensure it stays at 1
        headerOpacity.setValue(1);
        counterOpacity.setValue(1);
      }
    });
  }, [headerOpacity, counterOpacity]);

  const scheduleHide = useCallback(
    (shouldAutoHide: boolean) => {
      clearHideTimer();
      if (!shouldAutoHide || !shouldShowHeader) return;
      hideTimer.current = setTimeout(() => {
        fadeOutUI();
        hideTimer.current = null;
      }, AUTO_HIDE_DELAY);
    },
    [clearHideTimer, shouldShowHeader, fadeOutUI]
  );

  const showHeaderControls = useCallback(
    (autoHide: boolean) => {
      fadeInUI();
      scheduleHide(autoHide);
    },
    [scheduleHide, fadeInUI]
  );

  const hideHeaderControls = useCallback(() => {
    clearHideTimer();
    fadeOutUI();
  }, [clearHideTimer, fadeOutUI]);

  const handleBackdropPress = useCallback(() => {
    if (headerVisible) {
      hideHeaderControls();
    } else {
      showHeaderControls(true);
    }
  }, [headerVisible, hideHeaderControls, showHeaderControls]);

  const handleBack = useCallback(() => {
    handleMenuClose();
    setIsOpen();
  }, [setIsOpen, handleMenuClose]);

  useEffect(() => {
    if (isOpen && shouldShowHeader) {
      headerOpacity.setValue(1);
      counterOpacity.setValue(1);
      setHeaderVisible(true);
      if (Platform.OS === 'ios') {
        StatusBar.setHidden(false, 'fade');
      }
      statusBarHidden.current = false;
      showHeaderControls(true);
    }
    return () => {
      clearHideTimer();
      if (Platform.OS === 'ios' && statusBarHidden.current) {
        StatusBar.setHidden(false, 'fade');
      }
    };
  }, [isOpen, shouldShowHeader, showHeaderControls, clearHideTimer, headerOpacity, counterOpacity]);


  const handleDownloadPress = useCallback(async () => {
    setMenuVisible(false);
    if (onDownload) {
      try {
        await onDownload(currentMedia);
      } catch (e) {
        console.warn('Custom download handler failed', e);
        showError('Download failed');
      }
      return;
    }

    try {
      if (!currentMedia) {
        showError('Invalid media URL');
        return;
      }

      const urlParts = currentMedia.split('/');
      const rawFileName = urlParts[urlParts.length - 1] || 'media';
      const fileName = rawFileName.split('?')[0];
      const extension = fileName.split('.').pop()?.toLowerCase() || '';
      const videoExtensions = ['mov', 'mp4', 'avi', 'mkv', 'flv', 'm4v', 'webm'];
      const photoExtensions = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'heic', 'heif'];
      const isVideo = videoExtensions.includes(extension);
      const finalExtension = isVideo ? 'mp4' : (photoExtensions.includes(extension) ? extension : 'jpg');
      const mediaId = Date.now();
      const finalFileName = `media_${mediaId}.${finalExtension}`;

      await download({
        url: currentMedia,
        fileName: finalFileName,
        thumbnailUrl: currentMedia,
        showToast: false,
        onSuccess: async (filePath) => {
          try {
            if (filePath) {
              const mediaType: 'photo' | 'video' = isVideo ? 'video' : 'photo';
              await CameraRoll.save(filePath, { type: mediaType, album: 'Posts' });
              showSuccess('Saved to gallery');
            }
            console.log('✅ Media downloaded successfully to:', filePath);
          } catch (e) {
            console.error('Error saving to gallery:', e);
            showError('Downloaded but failed to save to gallery');
          }
        },
        onError: (error) => {
          console.error('❌ Media download failed:', error);
          showError('Failed to download media');
        },
      });
    } catch (error) {
      console.error('Error in handleDownloadPress:', error);
      showError('Failed to download media');
    }
  }, [currentMedia, onDownload, download, showSuccess, showError]);

  const handleCopyPress = useCallback(() => {

    if (onCopy) {
      onCopy(currentMedia);
      return;
    }

    try {
      Clipboard.setString(currentMedia);
      showSuccess('Link copied to clipboard');
    } catch (err) {
      console.warn('Failed to copy link', err);
      showError('Copy not available');
    }
  }, [currentMedia, onCopy, showSuccess, showError]);

  const handleReportPress = useCallback(() => {
    setMenuVisible(false);
    try {
      setIsOpen();
    } catch (e) {
      console.warn('Failed to close media popup before reporting', e);
    }
    onReport?.('Reported from media popup');
  }, [onReport, setIsOpen]);

  const handleAddToStory = useCallback(() => {
    setMenuVisible(false);
    try {
      setIsOpen();
    } catch (e) {
      console.warn('Failed to close media popup before action', e);
    }
   showError('Add to story not implemented');
  }, [setIsOpen, showError]);

  const handleOpenQualityModal = useCallback(() => {
    // Restore original tap behavior: open immediately without artificial delay
    setMenuVisible(false);
    setVideoQualityVisible(true);
  }, []);

  const handleOpenPlaybackSpeed = useCallback(() => {
    // Restore original tap behavior: open immediately without artificial delay
    setMenuVisible(false);
    setPlaybackSpeedVisible(true);
  }, []);

  const downloadMenuItem = useMemo<PopoverMenuItem>(() => ({
    icon: <DownloadIcon color="white" />,
    text: 'Download to device',
    textColor: '#FFFFFF',
    onPress: handleDownloadPress
  }), [handleDownloadPress]);

  const copyMenuItem = useMemo<PopoverMenuItem>(() => ({
    icon: <CopyIcon color="white" />,
    text: 'Copy link',
    textColor: '#FFFFFF',
    onPress: handleCopyPress,
    closeOnPress: true
  }), [handleCopyPress]);

  const reportMenuItem = useMemo<PopoverMenuItem>(() => ({
    icon: <FlagIcon color='#FF8000' />,
    text: 'Report',
    textColor: '#FF8000',
    onPress: handleReportPress
  }), [handleReportPress]);

  const videoQualityMenuItem = useMemo<PopoverMenuItem>(() => {
    return {
      icon: <HqIcon color='#FFFFFF' />,
      text: 'Video Quality',
      textColor: '#FFFFFF',
      onPress: () => {
        handleOpenQualityModal();
      }
    };
  }, [handleOpenQualityModal]);

  const playbackSpeedMenuItem = useMemo<PopoverMenuItem>(() => {
    return {
      icon: <PostsPlaybackSpeed color='#FFFFFF' />,
      text: 'Playback Speed',
      textColor: '#FFFFFF',
      onPress: () => {
        handleOpenPlaybackSpeed();
      }
    };
  }, [handleOpenPlaybackSpeed]);

  const addToStoryMenuItem = useMemo<PopoverMenuItem>(() => ({
    icon: <ShareStoryIcon color='#FFFFFF' />,
    text: 'Add to story',
    textColor: '#FFFFFF',
    onPress: handleAddToStory
  }), [handleAddToStory]);

  const popoverItems = useMemo(() => {
    if (mediaIsVideo) {
      return [
        videoQualityMenuItem,
        playbackSpeedMenuItem,
        downloadMenuItem,
        copyMenuItem,
        addToStoryMenuItem,
        reportMenuItem
      ];
    }

    return [downloadMenuItem, copyMenuItem, reportMenuItem];
  }, [mediaIsVideo, videoQualityMenuItem, playbackSpeedMenuItem, downloadMenuItem, copyMenuItem, addToStoryMenuItem, reportMenuItem]);


  const carouselItemStyle = useMemo(() => ({
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
  }), []);

  const renderCarouselItem = useCallback(({ item, index }: { item: string; index: number }) => {
    const itemIsVideo = isVideo(item);
    const isActiveItem = index === activeCarouselIndex;

    return (
      <View
        style={carouselItemStyle}
        collapsable={false}
        removeClippedSubviews={false}
        pointerEvents="box-none">
        {itemIsVideo ? (
          <StyledVideo
            ref={(ref) => {
              if (ref) {
                videoRefsMap.current.set(item, ref);
                if (index === activeCarouselIndex) {
                  videoRef.current = ref;
                }
              } else {
                videoRefsMap.current.delete(item);
              }
            }}
            source={{ 
              uri: (function() {
                try {
                  const convertToProxyURL = require('react-native-video-cache-control').default;
                  return convertToProxyURL({ url: item });
                } catch (e) {
                  return item;
                }
              })()
            }}
            style={[styles.image, { opacity: isVideoReady ? 1 : 0 }]}
            resizeMode="contain"
            repeat
            paused={!isActiveItem}
            muted={false}
            controls={false}
            volume={1}
            rate={playbackRate}
            maxBitRate={maxBitRate}
            selectedVideoTrack={selectedTrack as any}
            onBandwidthUpdate={isActiveItem ? handleVideoBandwidthUpdate as any : undefined}
            onReadyForDisplay={() => setIsVideoReady(true)}
            bufferConfig={lowLatencyBufferConfig as any}
          />
        ) : (
          <Image
            style={styles.image}
            source={{ uri: item }}
            resizeMode="contain"
            onError={() => {
            }}
          />
        )}
      </View>
    );
  }, [playbackRate, maxBitRate, selectedTrack, handleVideoBandwidthUpdate, carouselItemStyle, activeCarouselIndex]);

  const handleCarouselSnap = useCallback((index: number) => {
    setActiveCarouselIndex(index);

    const currentItem = mediaArray[index];
    const currentItemIsVideo = currentItem && isVideo(currentItem);

    videoRefsMap.current.forEach((videoRefItem, url) => {
      if (videoRefItem) {
        try {
          if (url === currentItem && currentItemIsVideo) {
            videoRef.current = videoRefItem;
            if (typeof videoRefItem.resume === 'function') {
              videoRefItem.resume();
            }
          } else {
            if (typeof videoRefItem.pause === 'function') {
              videoRefItem.pause();
            }
          }
        } catch (error) {
          console.warn('Error controlling video playback:', error);
        }
      }
    });

    setCurrentIndex(index);

    headerOpacity.setValue(1);
    counterOpacity.setValue(1);

    requestAnimationFrame(() => {
      setHeaderVisible(true);
      if (Platform.OS === 'ios') {
        StatusBar.setHidden(false, 'fade');
      }
      statusBarHidden.current = false;
      clearHideTimer();
      scheduleHide(true);
    });
  }, [media, initialIndex, originalMediaArray.length, mediaArray, clearHideTimer, scheduleHide, headerOpacity, counterOpacity]);

  const sharedOverlays = (
    <>
      <VideoQualityModal
        isVisible={videoQualityVisible}
        onClose={() => setVideoQualityVisible(false)}
        onQualitySelect={quality => {
          setSelectedQuality(quality);
        }}
        selectedQuality={selectedQuality}
        actualQuality={actualQuality}
        videoRef={videoRef}
        videoUrl={currentMedia}
      />
      <PlaybackSpeedModal
        isVisible={playbackSpeedVisible}
        onClose={() => setPlaybackSpeedVisible(false)}
        onSpeedSelect={speed => {
          setSelectedPlaybackSpeed(speed);
        }}
        selectedSpeed={selectedPlaybackSpeed}
      />
    </>
  );

  if (mediaArray.length === 1 && mediaIsVideo) {
    return (
      <>
        <VideoPostModal
          visible={isOpen}
          onClose={setIsOpen}
          videoUrl={currentMedia}
          onPressMenu={handleMenuOpen}
          onPressProfile={handleRedirectToProfile}
          user={user}
          showHeader={headerVisible}
          videoRef={videoRef}
          menuVisible={menuVisible}
          menuItems={popoverItems}
          onMenuClose={handleMenuClose}
          videoQualityVisible={videoQualityVisible}
          onVideoQualityClose={() => setVideoQualityVisible(false)}
          onQualitySelect={quality => {
            setVideoQualityVisible(false);
            setSelectedQuality(quality);
          }}
          selectedQuality={selectedQuality}
          actualQuality={actualQuality}
          playbackSpeedVisible={playbackSpeedVisible}
          onPlaybackSpeedClose={() => setPlaybackSpeedVisible(false)}
          onSpeedSelect={speed => {
            setSelectedPlaybackSpeed(speed);
          }}
          selectedSpeed={selectedPlaybackSpeed}
          videoConfig={{
            playbackRate,
            maxBitRate,
            selectedVideoTrack: selectedTrack,
            onBandwidthUpdate: handleVideoBandwidthUpdate,
            onProgress: handleVideoProgress,
            onLoad: handleVideoLoad
          }}
        />
      </>
    );
  }

  return (
    <>
      <Modal
        visible={isOpen}
        transparent
        animationType="none"
        onRequestClose={setIsOpen}
        statusBarTranslucent
        presentationStyle={Platform.OS === 'ios' ? 'overFullScreen' : undefined}>
        <StatusBar
          animated={true}
          barStyle="light-content"
          translucent
          backgroundColor="transparent"
        />
        <View style={styles.container}>
          {shouldShowHeader && (
            <Animated.View
              ref={headerRef}
              collapsable={false}
              onLayout={handleHeaderLayout}
              style={[
                styles.header,
                {
                  opacity: headerOpacity,
                  position: 'absolute',
                  top: Platform.OS === 'android' ? (StatusBar.currentHeight || 0) : insets.top,
                  zIndex: 100,
                  overflow: 'hidden'
                }
              ]}
              pointerEvents={headerVisible ? "auto" : "none"}>
              <View style={[styles.headerContent, {
                height: headerContentHeight,
                minHeight: headerContentHeight,
                maxHeight: headerContentHeight
              }]}>
                <IconButton onPress={handleBack} className="w-10 h-10">
                  <BackIcon width={20} height={20} />
                </IconButton>
                <View style={{
                  flex: 1,
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: headerContentHeight
                }}>
                  <Text
                    className="text-lg font-semibold text-white"
                    style={{
                      textAlign: 'center',
                      lineHeight: headerContentHeight * 0.5,
                      height: headerContentHeight * 0.5
                    }}>
                    {originalMediaArray.length > 1
                      ? `${currentIndex + 1} of ${originalMediaArray.length}`
                      : '1 of 1'}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={e => {
                    e.stopPropagation();
                    showHeaderControls(true);
                    handleMenuOpen();
                  }}
                  style={{
                    width: headerContentHeight,
                    height: headerContentHeight,
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                  <PointsIcon color="rgba(205, 208, 219, 0.5)" />
                </TouchableOpacity>
              </View>
            </Animated.View>
          )}

          {menuVisible && (
            <>
              <TouchableOpacity
                activeOpacity={1}
                onPress={handleMenuClose}
                style={styles.menuOverlay}
              />
              <Animated.View
                pointerEvents="box-none"
                style={[
                  styles.menuContainer,
                  {
                    top: shouldShowHeader && headerVisible
                      ? insets.top + 58
                      : insets.top + 50,
                    opacity: headerOpacity
                  }
                ]}
              >
                <View
                  className="rounded-2xl backdrop-blur-[60px] opacity-100 py-2"
                  style={{
                    minWidth: 240,
                    backgroundColor: '#2b3136'
                  }}
                >
                  {popoverItems.map((btn, index) => (
                    <View key={btn.text}>
                      <TouchableOpacity
                        className="flex-row items-center py-3 px-3 rounded-lg active:bg-blue-2"
                        onPress={() => {
                          if (btn.closeOnPress !== false) {
                            handleMenuClose();
                          }
                          btn.onPress?.();
                        }}
                      >
                        {btn.icon}
                        <Text className="text-base font-normal text-lm-primary ml-3 flex-1" style={{ color: btn.textColor || undefined }}>
                          {btn.text}
                        </Text>
                        {btn.showIndicator && (
                          <View
                            className="w-3 h-3 rounded-full mr-2"
                            style={{ backgroundColor: btn.indicatorColor || '#717171' }}
                          />
                        )}
                      </TouchableOpacity>
                      {index < popoverItems.length - 1 && (
                        <View className="h-px bg-gray-600" />
                      )}
                    </View>
                  ))}
                </View>
              </Animated.View>
            </>
          )}

          {mediaArray.length > 1 ? (
            <View style={styles.imageContainer}>
              <ReanimatedCarousel
                key={`carousel-${initialIndex}`}
                ref={carouselRef}
                data={mediaArray}
                renderItem={renderCarouselItem}
                width={SCREEN_WIDTH}
                height={SCREEN_HEIGHT}
                onSnapToItem={handleCarouselSnap}
                defaultIndex={initialIndex}
                scrollAnimationDuration={80}
                loop={false}
                enabled={true}
                autoPlay={false}
                autoPlayInterval={0}
              />
              {/* Tap overlay for header toggle */}
              <Pressable
                style={StyleSheet.absoluteFill}
                onPress={handleBackdropPress}
                hitSlop={{ top: 100, bottom: 100, left: 0, right: 0 }}
                pointerEvents="box-none"
              />
            </View>
          ) : (
            <Pressable
              style={styles.imageContainer}
              onPress={handleBackdropPress}>
              <View
                style={styles.imageWrapper}
                pointerEvents="box-none">
                {currentMedia ? (
                  isVideo(currentMedia) ? (
                    <StyledVideo
                      ref={videoRef}
                      source={{ uri: currentMedia }}
                      style={styles.image}
                      resizeMode="contain"
                      repeat
                      paused={false}
                      controls={false}
                      volume={1}
                      rate={playbackRate}
                      maxBitRate={maxBitRate}
                      selectedVideoTrack={selectedTrack as any}
                      onBandwidthUpdate={handleVideoBandwidthUpdate as any}
                      onProgress={handleVideoProgress as any}
                      onLoad={handleVideoLoad as any}
                      bufferConfig={lowLatencyBufferConfig as any}
                      onError={(error) => {
                        console.log('Video error:', error);
                        console.log('Failed to load video URL:', currentMedia);
                      }}
                    />
                  ) : (
                    <Image
                      style={styles.image}
                      source={{ uri: currentMedia }}
                      resizeMode="contain"
                      onError={error => {
                        console.log('Image error:', error);
                        console.log('Failed to load image URL:', currentMedia);
                      }}
                      onLoad={() => {
                        console.log('Image loaded successfully:', currentMedia);
                      }}
                      onLoadStart={() => {
                        console.log('Image loading started:', currentMedia);
                      }}
                    />
                  )
                ) : (
                  <View style={styles.errorContainer} pointerEvents="box-none">
                    <Text style={styles.errorText}>No media available</Text>
                    <Text style={styles.errorSubtext}>
                      Media URL: {currentMedia || 'null'}
                    </Text>
                  </View>
                )}
              </View>
            </Pressable>
          )}

        </View>

        <DownloadProgressModal
          visible={isDownloading}
          progress={progress}
          fileName={currentFileName}
          thumbnailUrl={hookThumbnailUrl}
          onCancel={cancelDownload}
        />
      </Modal>
      {sharedOverlays}
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'black',
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    backgroundColor: 'rgba(0, 0, 0, 0.5)'
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    height: 44,
    minHeight: 44,
    maxHeight: 44
  },
  menuOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 999,
    backgroundColor: 'transparent'
  },
  menuContainer: {
    position: 'absolute',
    right: 12,
    zIndex: 1000
  },
  imageContainer: {
    flex: 1,
    backgroundColor: 'black',
    justifyContent: 'center',
    alignItems: 'center'
  },
  imageWrapper: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center'
  },
  image: {
    width: '100%',
    height: '100%'
  },
  errorContainer: {
    justifyContent: 'center',
    alignItems: 'center'
  },
  errorText: {
    color: '#666',
    fontSize: 16,
    textAlign: 'center'
  },
  errorSubtext: {
    color: '#999',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 8
  },
  counterContainer: {
    position: 'absolute',
    left: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    zIndex: 100
  },
  counterText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600'
  }
});

export default ViewMediaPopup;
