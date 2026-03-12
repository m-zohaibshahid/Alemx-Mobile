import React, { useState, useEffect, useRef } from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet, Platform, ActivityIndicator } from 'react-native';
import { BlurView } from '@react-native-community/blur';
import FastImage from 'react-native-fast-image';
import StyledFastImage from 'components/styled/fast-image';
import { COLORS } from 'lib/colors';
import type { MediaItem } from './media-grid';
import ArrowLeftIcon from 'assets/svgs/arrow-left.svg';
import PointsIcon from 'assets/svgs/points.svg';
import ChatIcon from 'assets/svgs/chat/chat_svg.svg';
import DownloadIcon from 'assets/svgs/download-icon.svg';
import ForwardMenuIcon from 'assets/svgs/chat/forward_svg.svg';
import ForwardIcon from 'assets/svgs/forward-icon.svg';
import DeleteWhiteIcon from 'assets/svgs/delete-white-icon.svg';
import { DeleteChatConfirmation } from 'components/chat/molecules/delete-chat-confirmation';
import { CopiedToast } from 'components/chat/molecules/copied-toast';

interface ImageMediaViewerProps {
  visible: boolean;
  media: MediaItem | null;
  onClose: () => void;
  onShowInChat?: () => void;
  onForward?: () => void;
  onUpload?: () => void;
  onSelect?: (mediaId: string) => void;
  chatName?: string;
  date?: string;
}

function formatDate(dateString?: string): string {
  if (!dateString) return '14.03.25';
  const date = new Date(dateString);
  const day = date.getDate().toString().padStart(2, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const year = date.getFullYear().toString().slice(-2);
  return `${day}.${month}.${year}`;
}

export function ImageMediaViewer({
  visible,
  media,
  onClose,
  onShowInChat,
  onForward,
  onSelect,
  chatName = 'Marco Bellamy',
  date,
  onUpload,
}: ImageMediaViewerProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [imageLoadError, setImageLoadError] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showToast, setShowToast] = useState(false);

  const onCloseRef = useRef(onClose);
  const onShowInChatRef = useRef(onShowInChat);
  const onForwardRef = useRef(onForward);
  const onSelectRef = useRef(onSelect);

  // Update refs when props change
  useEffect(() => {
    onCloseRef.current = onClose;
    onShowInChatRef.current = onShowInChat;
    onForwardRef.current = onForward;
    onSelectRef.current = onSelect;
  }, [onClose, onShowInChat, onForward, onSelect]);

  useEffect(() => {
    if (visible && media) {
      setIsLoading(true);
      setImageLoadError(false);
      const hideLoaderTimeout = setTimeout(() => {
        setIsLoading(false);
      }, 300);
      return () => clearTimeout(hideLoaderTimeout);
    } else if (!visible) {
      setIsLoading(true);
      setImageLoadError(false);
    }
  }, [visible, media]);

  const closeModal = () => {
    setShowMenu(false);
    setShowToast(false);
    onClose();
  }

  const showToastModal = () => {
    setShowToast(true);
    setShowMenu(false);

    setTimeout(() => {
      setShowToast(false);
    }, 2000);
  };

  if (!media) {
    return (
      <Modal
        visible={false}
        transparent
        animationType="fade"
        onRequestClose={onCloseRef.current}>
        <View style={styles.container} />
      </Modal>
    );
  }

  const imageUrl = media.thumbnail || media.uri;
  let finalUrl = imageUrl;

  if (!finalUrl) {
    console.error('ImageMediaViewer: No valid URL found for media', media);
    return (
      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={onCloseRef.current}>
        <View style={styles.container}>
          <TouchableOpacity
            style={StyleSheet.absoluteFill}
            activeOpacity={1}
            onPress={onCloseRef.current}
          />
        </View>
      </Modal>
    );
  }

  if (finalUrl && typeof finalUrl === 'string' && !finalUrl.startsWith('http') && !finalUrl.startsWith('file://') && !finalUrl.startsWith('content://')) {
    const cleanUrl = finalUrl.startsWith('/') ? finalUrl.substring(1) : finalUrl;
    finalUrl = `https://dpgpxxmt6druy.cloudfront.net/${cleanUrl}`;
  }

  console.log('ImageMediaViewer: Rendering image with URL:', finalUrl?.substring(0, 100));

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
    >
      <View style={styles.container}>
        <BlurView
          style={StyleSheet.absoluteFill}
          blurType="dark"
          blurAmount={20}
          reducedTransparencyFallbackColor="#b3b3b380"
        />

        <View style={styles.backdrop}>
          <TouchableOpacity
            style={StyleSheet.absoluteFill}
            activeOpacity={1}
            onPress={() => onCloseRef.current?.()}
            hitSlop={{ top: 0, bottom: 0, left: 0, right: 0 }}
          />

          {!showDeleteConfirm && (
            <View style={styles.headerContainer}>
              <BlurView
                style={styles.headerBlur}
                blurType="light"
                blurAmount={0}
                reducedTransparencyFallbackColor="rgba(0, 0, 0, 0.28)"
              >
                <View style={styles.header}>
                  <TouchableOpacity onPress={closeModal} style={styles.backButton} activeOpacity={0.7}>
                    <ArrowLeftIcon width={24} height={24} color={COLORS.white} />
                  </TouchableOpacity>
                  <View style={styles.headerCenter}>
                    <Text style={styles.headerName}>{chatName}</Text>
                    <Text style={styles.headerDate}>{formatDate(date)}</Text>
                  </View>
                  <TouchableOpacity
                    style={styles.menuButton}
                    activeOpacity={0.7}
                    onPress={() => {
                      setShowMenu(!showMenu)
                      setShowToast(false)
                    }}
                  >
                    <PointsIcon width={24} height={24} color={COLORS.white} />
                  </TouchableOpacity>
                </View>
              </BlurView>
            </View>
          )}

          <View style={styles.mediaWrapper} pointerEvents="box-none">
            <TouchableOpacity
              style={styles.mediaFrame}
              activeOpacity={1}
              onPress={() => { setShowMenu(false) }}
            >
              {imageLoadError ? (
                <View style={[styles.media, { justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.secondaryBg }]}>
                  <Text style={{ color: COLORS.gray50, fontSize: 14, fontFamily: 'Inter' }}>
                    Failed to load image
                  </Text>
                </View>
              ) : (
                <View
                  style={styles.media}
                  onLayout={() => {
                    if (isLoading) {
                      setTimeout(() => setIsLoading(false), 100);
                    }
                  }}
                >
                  <StyledFastImage
                    key={`image-${finalUrl}`}
                    source={{
                      uri: finalUrl,
                      priority: FastImage.priority.high,
                      cache: FastImage.cacheControl.immutable
                    }}
                    style={styles.media}
                    resizeMode={FastImage.resizeMode.cover}
                    onError={() => {
                      console.error('ImageMediaViewer: Image load error for URL:', finalUrl);
                      setImageLoadError(true);
                      setIsLoading(false);
                    }}
                    onLoad={() => {
                      console.log('ImageMediaViewer: Image loaded successfully:', finalUrl);
                      setImageLoadError(false);
                      setIsLoading(false);
                    }}
                    onLoadEnd={() => {
                      console.log('ImageMediaViewer: Image load ended:', finalUrl);
                      setIsLoading(false);
                    }}
                    onLoadStart={() => {
                      console.log('ImageMediaViewer: Image load started:', finalUrl);
                      setIsLoading(true);
                      setImageLoadError(false);
                    }}
                  />
                  {isLoading && (
                    <View style={styles.loaderOverlay}>
                      <ActivityIndicator size="large" color={COLORS.white} />
                    </View>
                  )}
                </View>
              )}
            </TouchableOpacity>
          </View>

          {!showDeleteConfirm && (
            <View style={styles.footerContainer}>
              <BlurView
                style={styles.footerBlur}
                blurType="light"
                blurAmount={0}
                reducedTransparencyFallbackColor="rgba(0, 0, 0, 0.28)"
              >
                <View style={styles.footer}>
                  <TouchableOpacity
                    style={styles.footerButton}
                    activeOpacity={0.7}
                    onPress={() => {
                      setShowMenu(false)
                      setShowDeleteConfirm(true)
                    }}
                  >
                    <DeleteWhiteIcon width={24} height={24} color={COLORS.white} />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.footerButton}
                    activeOpacity={0.7}
                    onPress={() => {
                      setShowMenu(false)
                      onUpload?.()
                    }}
                  >
                    <ForwardMenuIcon width={24} height={24} color={COLORS.white} />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.footerButton}
                    activeOpacity={0.7}
                    onPress={() => {
                      setShowMenu(false)
                      onForward?.()
                    }}
                  >
                    <ForwardIcon width={24} height={24} color={COLORS.white} />
                  </TouchableOpacity>
                </View>
              </BlurView>
            </View>
          )}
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
          visible={showDeleteConfirm}
          onClose={() => setShowDeleteConfirm(false)}
          onConfirm={() => {
            setShowDeleteConfirm(false);
            onCloseRef.current?.();
          }}
          deleteText='Delete for me'
          chatName={chatName}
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

      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Platform.OS === 'ios' ? 'transparent' : 'rgba(0, 0, 0, 0.85)',
  },
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 0,
    paddingVertical: 0,
    zIndex: 1,
  },
  mediaWrapper: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mediaFrame: {
    width: '100%',
    height: '100%',
    borderRadius: 0,
    overflow: 'hidden',
    backgroundColor: COLORS.primaryBg,
  },
  media: {
    width: '100%',
    height: '100%',
  },
  loaderOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    zIndex: 1,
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
  headerContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 110,
    zIndex: 10,
  },
  headerBlur: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.51)',
  },
  headerContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 40,
  },
  textContainer: {
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center'
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  headerButton: {
    padding: 8,
  },
  headerButtonText: {
    color: COLORS.white,
    fontSize: 16,
  },
  headerActions: {
    flexDirection: 'row',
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
    color: COLORS.white,
    fontSize: 12,
    fontFamily: 'Inter',
    marginTop: 4
  },
  menuButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
    zIndex: 10,
  },
  footerBlur: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.51)',
  },
  footer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 2,
    paddingBottom: Platform.OS === 'ios' ? 20 : 12,
    paddingTop: 12,
  },
  footerButton: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  footerButtonText: {
    color: COLORS.white,
    fontSize: 12,
    fontFamily: 'Inter',
    marginTop: 4,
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
