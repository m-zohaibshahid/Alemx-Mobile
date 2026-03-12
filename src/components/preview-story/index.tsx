import React, { useEffect, useState, useRef, useCallback, useContext } from 'react';
import {
  Animated,
  Dimensions,
  Image,
  Keyboard,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  KeyboardAvoidingView,
  Platform,
  Modal,
} from 'react-native';
import { IS_IOS } from 'lib/constants/platform';
import TrackPlayer from 'react-native-track-player';
import { StoriesData, StoryMusic } from 'navigation/screens/add-story';
import MenuSheet from 'components/bottom-sheets/menu-sheet';
import useUser from 'store/user';
import MenuSheetButton from 'components/menu-sheet-button';
import type { MenuSheetButtonProps } from 'components/menu-sheet-button';
import CustomComments from 'components/custom-comments';
import ReportActionSheet from 'components/report-action-sheet';
import NoticeModal from 'components/NoticeModal';
import CancelPollReel from 'components/cancel-poll-reel';
import { generateUniqueId } from 'lib/utils/generateUniqueId';
import type { User } from 'types/base/User';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { useRoute, RouteProp, useNavigation, useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FlagIcon from 'assets/svgs/flag.svg';
import TrashIcon from 'assets/svgs/trash.svg';
import OffEyeIcon from 'assets/svgs/off-eye.svg';
import LoadingModal from 'components/modals/loading';
import UploadProgressModal from 'components/modals/upload-progress';
import { LocationDataResponse } from 'types/form/adv-form';
import { ReelTextsData } from 'types/services/reels';
import { COLORS } from 'lib/colors';
import StyledVideo from 'components/styled/video';
import CloseIcon from 'assets/svgs/close.svg';

import ShareBottomSheet from 'components/share-story';
import StoryMenu from 'components/story-menu';
import SaveConfirmation from 'components/save-confirmation';
import DonateModal from 'components/posts-donates/DonateModal';
import DeleteStoryModal from 'components/delete-story';
import StoryPrivacyModal from 'components/story-privacy-modal';
import HideAuthorModal from 'components/profile-posts/hideAuthor-modal';
import ShareStoryActionSheet from 'components/share-story-action-sheet';
import MediaEditor from 'components/media-editor';
import MusicActionSheet from 'components/music-action-sheet';
import { EnergeticMusicItem } from 'services/music/stories/energetic-music';
import { AppToastContext } from 'wallet/common/components/AppToast/context';
import DeleteStoryFilesModal from 'components/delete-story-modal';
import {
  StoryContent,
  StoryHeader,
  StoryProgressBars,
  StoryActions,
  StoryTexts,
  StoryBottomBar,
  StoryPublishSection,
  StoryEmojiPicker,
  StoryTouchAreas
} from './components';
import {
  useStoryMusic,
  useStoryVideo,
  useStoryInteractions,
  useStoryNavigation,
  useStoryPause,
  useStoryEditing,
  useStoryPublishing,
  useStoryDeletion,
  useStoryEffects,
  useStoryUtils,
  useStoryHandlers
} from './hooks';

interface PreviewStoryProps {
  stories: StoriesData;
  setStories: React.Dispatch<React.SetStateAction<StoriesData>>;
  onLikePress: (storyIndex: number) => void;
  onDeletePress: (storyIndex: number) => void;
  onStoryEnd?: (storyIndex: number) => void;
  setLikedStories?: (updates: Partial<StoryContent>, storyIndex: number) => void;
  handleClose: () => void;
  release?: boolean;
  preview?: boolean;
  initialStoryIndex?: number;
  onStoryIndexChange?: (currentStoryIndex: number) => void;
  handleBack?: () => void;
  createStory?: () => void;
  user: User | null;
  music: StoryMusic | null;
  setMusic: (value: StoryMusic | null) => void;
  customTapLeft?: (value: string) => void;
  customTapRight?: (value: string) => void;
  previewLocation?: LocationDataResponse | null;
  archive?: boolean;
  isActive?: boolean;
  postData?: { mediaUrls: string[]; description: string; postLink: string };
  storyPrivacy?: any;
  setStoryPrivacy?: (value: any) => void;
  refetchStories?: () => void;
}
interface StoryContent {
  id: string;
  isLiked?: boolean;
  totalLikes?: number;
  [key: string]: any;
}
export interface ActiveStoryData {
  created: string;
  content: {
    path: string;
    isRawPhoto: boolean;
    height: number;
    orientation: string;
    width: number;
    uri: string;
    id: number;
    story_id?: string;
    fileName: string;
    fileSize: number;
    type: string;
    videoUrl?: string;
    duration?: number;
  };
  text:
  | {
    text: string;
    x: number;
    y: number;
  }[]
  | null;
  type: string;
  totalLikes: number;
  totalComments: number;
  isLiked: boolean;
  location?: null | {
    name: string;
    city: string;
    state: string;
    country: string;
    latitude: number;
    longitude: number;
  };
  allow_comments?: boolean;
  music?: [{
    id: number;
    music_url: string;
    created: string;
    status: string;
  }]
}

export interface MediaItem {
  id: string;
  uri: string;
  mediaType: 'photo' | 'video';
  width?: number;
  height?: number;
  fileName?: string;
  fileSize?: number;
  duration?: number;
  type?: string;
  setMusic?: () => void;
};

interface StoryContentData {
  media: MediaItem[];
  display_mode: 'grid' | 'carousel';
}

const MAX_PREVIEW_TIME = 10000;

interface PreviewStoryRouteParams {
  reel?: any;
}

function PreviewStory({
  stories,
  setStories,
  onLikePress,
  onDeletePress,
  onStoryEnd,
  setLikedStories,
  handleClose,
  release = false,
  preview = false,
  initialStoryIndex,
  onStoryIndexChange,
  handleBack,
  createStory,
  user,
  music,
  setMusic,
  customTapLeft,
  customTapRight,
  previewLocation,
  archive = false,
  isActive = true,
  storyPrivacy,
  setStoryPrivacy,
  postData,
  refetchStories,
}: PreviewStoryProps) {
  // Refs
  const progressAnim = useRef(new Animated.Value(0)).current;
  const [isStoryLoaded, setIsStoryLoaded] = useState(false);
  const videoPlayerRef = useRef<any>(null);
  const originalStoriesRef = useRef<StoriesData | null>(null);
  const originalMusicRef = useRef<StoryMusic | null>(null);
  const menuSheetRef = useRef<BottomSheetModal>(null);
  const sheetRef = useRef<BottomSheetModal>(null);
  const reportRef = useRef<BottomSheetModal>(null);
  const commentRef = useRef<TextInput>(null);
  const donateSheetRef = useRef<BottomSheetModal>(null);
  const shareRef = useRef<BottomSheetModal>(null);
  const PublishMultiRef = useRef<BottomSheetModal>(null);
  const PrivacyModalRef = useRef<BottomSheetModal>(null);
  const StoryMusicModalRef = useRef<BottomSheetModal>(null);

  // Grouped UI State
  const [uiState, setUIState] = useState({
    isShareOpen: false,
    isSheetOpen: false,
    isKeyboardVisible: false,
    issmileSelect: false,
    isVisibleNotice: false,
    isVisibleHideAuthor: false,
    deleteStoryView: false,
    showStoryMenu: false,
    storyMenu: false,
    isMediaEditorVisible: false,
    showSaveConfirmation: false,
    showComments: false,
    showDeleteModal: false,
    showDeleteFilesModal: false,
    isEmojiPickerShowing: false,
  });

  // Grouped Story/Media State
  const [storyState, setStoryState] = useState({
    currentStoryIndex: initialStoryIndex ?? 0,
    selectedThumbnailIndex: null as number | null,
    currentMediaIndex: 0,
    selectedMediaItem: null as MediaItem | null,
    gallerySelectedItems: [] as MediaItem[],
    storyId: undefined as number | undefined,
  });

  // Grouped Playback State
  const [playbackState, setPlaybackState] = useState({
    isPaused: false,
    videoDuration: null as number | null,
    isLongPress: false,
    isMuted: false,
  });

  // Grouped Comment/Input State
  const [inputState, setInputState] = useState({
    textComment: '',
  });

  // Grouped Upload State
  const [uploadState, setUploadState] = useState({
    isLoading: false,
    uploadProgress: 0,
    uploadMessage: 'Publishing story...',
  });

  // Grouped Window/Dimensions State
  const [windowState, setWindowState] = useState({
    windowWidth: Dimensions.get('window').width,
    windowHeight: Dimensions.get('window').height,
  });

  // Other individual states (less frequently updated)
  const [selectedPrivacyOption, setSelectedPrivacyOption] =
    useState<"everyone" | "followers" | "close" | "selected" | "nobody">("everyone");
  const [typeNotice, setTypeNotice] = useState<'delete' | 'hide' | 'discard' | null>(null);
  const [isNotificationOn, setIsNotificationOn] = useState(false);
  const [debugInfo, setDebugInfo] = useState<{ current?: string; queue?: any[]; state?: number | null }>({});

  // Local privacy state - use this instead of prop for UI updates
  const [localStoryPrivacy, setLocalStoryPrivacy] = useState<string>(storyPrivacy || "everyone");

  // Sync local state with prop when prop changes
  useEffect(() => {
    if (storyPrivacy) {
      setLocalStoryPrivacy(storyPrivacy);
    }
  }, [storyPrivacy]);

  // Helper functions to update nested state - stable with useCallback
  const updateUIState = useCallback((updates: Partial<typeof uiState>) => {
    setUIState(prev => ({ ...prev, ...updates }));
  }, []);

  const updateStoryState = useCallback((updates: Partial<typeof storyState>) => {
    setStoryState(prev => ({ ...prev, ...updates }));
  }, []);

  const updatePlaybackState = useCallback((updates: Partial<typeof playbackState>) => {
    setPlaybackState(prev => ({ ...prev, ...updates }));
  }, []);

  const updateInputState = useCallback((updates: Partial<typeof inputState>) => {
    setInputState(prev => ({ ...prev, ...updates }));
  }, []);

  const updateUploadState = useCallback((updates: Partial<typeof uploadState>) => {
    setUploadState(prev => ({ ...prev, ...updates }));
  }, []);

  const updateWindowState = useCallback((updates: Partial<typeof windowState>) => {
    setWindowState(prev => ({ ...prev, ...updates }));
  }, []);

  // Destructure for easier access
  const {
    isShareOpen,
    isSheetOpen,
    isKeyboardVisible,
    issmileSelect,
    isVisibleNotice,
    isVisibleHideAuthor,
    deleteStoryView,
    showStoryMenu,
    storyMenu,
    isMediaEditorVisible,
    showSaveConfirmation,
    showComments,
    showDeleteModal,
    showDeleteFilesModal,
    isEmojiPickerShowing,
  } = uiState;

  const {
    currentStoryIndex,
    selectedThumbnailIndex,
    currentMediaIndex,
    selectedMediaItem,
    gallerySelectedItems,
    storyId,
  } = storyState;

  const {
    isPaused,
    videoDuration,
    isLongPress,
    isMuted,
  } = playbackState;

  const { textComment } = inputState;
  const hasText = textComment.trim().length > 0;

  const {
    isLoading,
    uploadProgress,
    uploadMessage,
  } = uploadState;

  const { windowWidth, windowHeight } = windowState;

  // Store original stories state for reset functionality
  useEffect(() => {
    if (!originalStoriesRef.current && stories) {
      originalStoriesRef.current = JSON.parse(JSON.stringify(stories));
      originalMusicRef.current = music ? JSON.parse(JSON.stringify(music)) : null;
    }
  }, [stories, music]);

  const activeStory: ActiveStoryData =
    (stories?.content[currentStoryIndex] as unknown as ActiveStoryData) || null;

  const ownerUser = useUser(state => state.user);
  const navigation = useNavigation();
  const { show } = useContext(AppToastContext);
  const route =
    useRoute<RouteProp<{ params: PreviewStoryRouteParams }, 'params'>>();
  const reel = route.params?.reel;
  const reelPreviewImage = reel?.reel_images?.[0]?.images?.image_url;
  const isVideo =
    typeof reelPreviewImage === 'string' &&
    (reelPreviewImage.endsWith('.mp4') ||
      reelPreviewImage.endsWith('.mov') ||
      reelPreviewImage.endsWith('.avi') ||
      reelPreviewImage.endsWith('.MP4'));
  const reelPreviewMusic = reel?.reel_music?.[0]?.music?.music_url;

  const { playMusic, preloadNextMusic, stopMusic, syncMusicWithVideo } = useStoryMusic(music, reelPreviewMusic);
  const { preloadVideo } = useStoryVideo();
  const hasMusicForCurrent = Boolean(
    reelPreviewMusic || music?.uri || (activeStory?.music && activeStory.music.length && activeStory.music[0]?.music_url)
  );

  const setCurrentStoryIndexNavigation = useCallback((index: number | ((prev: number) => number)) => {
    if (typeof index === 'function') {
      setStoryState(prev => {
        const newIndex = index(prev.currentStoryIndex);
        return { ...prev, currentStoryIndex: newIndex };
      });
    } else {
      updateStoryState({ currentStoryIndex: index });
    }
  }, [updateStoryState]);

  const setVideoDurationNavigation = useCallback((duration: number | null) => {
    updatePlaybackState({ videoDuration: duration });
  }, [updatePlaybackState]);

  // Story Navigation Hook
  const { startAnimation, handleTapLeft, handleTapRight, remainingTime, resetStoryState } = useStoryNavigation(
    stories,
    currentStoryIndex,
    setCurrentStoryIndexNavigation,
    progressAnim,
    setVideoDurationNavigation,
    videoDuration,
    isLongPress,
    videoPlayerRef,
    onStoryEnd,
    customTapLeft,
    user,
    stopMusic
  );

  // Stable setters for pause hook to prevent infinite loops
  const setIsPausedStable = useCallback((paused: boolean) => {
    updatePlaybackState({ isPaused: paused });
  }, [updatePlaybackState]);

  const setIsLongPressStable = useCallback((longPress: boolean) => {
    updatePlaybackState({ isLongPress: longPress });
  }, [updatePlaybackState]);

  // Story Pause Hook
  const { handlePressIn, handlePressOut, resumeStory, playVideoAndMusic, cleanup: pauseCleanup, longPressTimer } = useStoryPause(
    setIsPausedStable,
    setIsLongPressStable,
    progressAnim,
    syncMusicWithVideo,
    startAnimation,
    remainingTime
  );

  // Story Editing Hook
  const { handleDone, handleResetStory, handleNextMedia, handlePreviousMedia, handleSaveEditedMedia, handleRemoveStory } = useStoryEditing(
    stories,
    setStories,
    currentStoryIndex,
    (index: number) => updateStoryState({ currentMediaIndex: index }),
    (item: MediaItem | null) => updateStoryState({ selectedMediaItem: item }),
    (items: MediaItem[]) => updateStoryState({ gallerySelectedItems: items }),
    (visible: boolean) => updateUIState({ isMediaEditorVisible: visible }),
    (id: number | undefined) => updateStoryState({ storyId: id }),
    activeStory,
    setMusic,
    originalStoriesRef,
    originalMusicRef,
    storyState.gallerySelectedItems,
    storyState.currentMediaIndex
  );

  // Story Publishing Hook
  const { handlePressPublish } = useStoryPublishing(
    stories,
    reel,
    createStory,
    refetchStories,
    stopMusic,
    (loading: boolean) => updateUploadState({ isLoading: loading }),
    (progress: number | ((prev: number) => number)) => {
      const newProgress = typeof progress === 'function' ? progress(uploadProgress) : progress;
      updateUploadState({ uploadProgress: newProgress });
    },
    (message: string) => updateUploadState({ uploadMessage: message })
  );

  // Callback declarations needed by hooks
  const handleCloseReportSheet = useCallback(() => {
    if (reportRef?.current) {
      reportRef.current.dismiss();
    }
  }, []);

  const handleCloseMenuSheet = useCallback(() => {
    if (menuSheetRef?.current) {
      menuSheetRef.current.dismiss();
    }
  }, []);

  // Update handlePressOut to use resumeStory
  const handlePressOutWithResume = useCallback(() => {
    handlePressOut();
    if (isLongPress && !isSheetOpen) {
      resumeStory();
    }
  }, [handlePressOut, isLongPress, resumeStory, isSheetOpen]);

  const handleKeyboardClose = useCallback(() => {
    if (Keyboard.isVisible()) {
      Keyboard.dismiss();
    }
    updateUIState({ isKeyboardVisible: false });
    handlePressOutWithResume();
  }, [handlePressOutWithResume, updateUIState]);

  // Stable setters for deletion hook
  const setCurrentStoryIndexDeletion = useCallback((index: number | ((prev: number) => number)) => {
    const newIndex = typeof index === 'function' ? index(currentStoryIndex) : index;
    updateStoryState({ currentStoryIndex: newIndex });
  }, [currentStoryIndex, updateStoryState]);

  const setVideoDurationDeletion = useCallback((duration: number | null) => {
    updatePlaybackState({ videoDuration: duration });
  }, [updatePlaybackState]);

  const setIsVisibleNoticeDeletion = useCallback((visible: boolean) => {
    updateUIState({ isVisibleNotice: visible });
  }, [updateUIState]);

  const setDeleteStoryViewDeletion = useCallback((view: boolean) => {
    updateUIState({ deleteStoryView: view });
  }, [updateUIState]);

  // Story Deletion Hook
  const { handleDeleteStory, handleHideStory, handleUnHideStory } = useStoryDeletion(
    activeStory,
    stories,
    currentStoryIndex,
    setCurrentStoryIndexDeletion,
    progressAnim,
    setVideoDurationDeletion,
    setIsVisibleNoticeDeletion,
    setTypeNotice,
    setDeleteStoryViewDeletion,
    handleCloseMenuSheet,
    handleClose,
    onStoryEnd,
    stopMusic,
    refetchStories
  );

  // Story Interactions Hook
  const {
    handleSave,
    handleHideAuthorStory,
    handleUnfollow,
    handleNotInterested,
    handleSendMessage,
    handleClickReaction,
    handleSendReport,
    handleViewStory,
    handleToggleNotification: handleToggleNotificationHook,
    isDownloading: isDownloadingStory,
    progress: storyProgress,
    currentFileName: storyFileName,
    cancelDownload: cancelDownloadStory
  } = useStoryInteractions(
    activeStory,
    user,
    ownerUser,
    (open: boolean) => updateUIState({ isSheetOpen: open }),
    (show: boolean) => updateUIState({ showStoryMenu: show }),
    (menu: boolean) => updateUIState({ storyMenu: menu }),
    (visible: boolean) => updateUIState({ isVisibleNotice: visible }),
    setTypeNotice,
    (visible: boolean) => updateUIState({ isVisibleHideAuthor: visible }),
    (show: boolean) => updateUIState({ showSaveConfirmation: show }),
    (text: string) => updateInputState({ textComment: text }),
    (visible: boolean) => updateUIState({ isKeyboardVisible: visible }),
    handleKeyboardClose,
    handleCloseMenuSheet,
    handleCloseReportSheet,
    stopMusic
  );

  // Wrapper for toggle notification
  const handleToggleNotification = useCallback(() => {
    handleToggleNotificationHook(isNotificationOn, setIsNotificationOn);
  }, [handleToggleNotificationHook, isNotificationOn, setIsNotificationOn]);

  // Story Utils Hook
  const { getTimeAgo, capitalizeFirstLetter, getTouchAreaHeight, toggleCommentStory } = useStoryUtils(
    stories,
    activeStory,
    music,
    setStories
  );

  // Story Handlers Hook
  const {
    removeStory,
    handleShareStory,
    handlePrivacyFun,
    handleNavigation,
    handleStatusNavigation,
    editButtons,
    handleVideoLoad,
    handleVideoProgress,
    handleVideoError,
    handleVideoEnd,
    handleReplaceMusic,
    handleDeleteMusic,
  } = useStoryHandlers({
    stories,
    setStories,
    currentStoryIndex,
    activeStory,
    isPaused,
    shareRef,
    PrivacyModalRef,
    StoryMusicModalRef,
    updateUIState,
    updateStoryState,
    updatePlaybackState,
    syncMusicWithVideo,
    setMusic,
    stopMusic,
    handleDone,
    handleResetStory,
    progressAnim,
    videoDuration,
  });

  const handleOpenSheet = useCallback(() => {
    sheetRef.current?.present();
    updateUIState({ isSheetOpen: true });
  }, [updateUIState]);

  // Whether bottom reply input is enabled for this user/story
  const isReplyInputEnabled = release && user?.user_id !== ownerUser?.id;

  const handleOpenReportSheet = useCallback(() => {
    updateUIState({ storyMenu: false, isSheetOpen: true });
    reportRef.current?.present();
  }, [updateUIState]);



  const storyBtns: MenuSheetButtonProps[] =
    user?.user_id == ownerUser?.id
      ? [
        {
          icon: <TrashIcon color='#717171' />,
          text: 'Delete',
          onPress: () => {
            updateUIState({ isVisibleNotice: true });
            setTypeNotice('delete');
          }
        }
      ]
      : [
        {
          icon: <FlagIcon />,
          text: 'Report',
          onPress: () => handleOpenReportSheet()
        },
        {
          icon: <OffEyeIcon color='#717171' />,
          text: 'Hide',
          onPress: () => {
            updateUIState({ isVisibleNotice: true });
            setTypeNotice('hide');
          }
        }
      ];


  const handleMenuPress = useCallback(() => {
    setUIState(prev => ({
      ...prev,
      isSheetOpen: !prev.isSheetOpen,
      showStoryMenu: !prev.isSheetOpen,
    }));
  }, []);

  const handleotherUserMenu = useCallback(() => {
    setUIState(prev => ({
      ...prev,
      isSheetOpen: !prev.isSheetOpen,
      storyMenu: !prev.isSheetOpen,
    }));
    if (Keyboard.isVisible()) {
      Keyboard.dismiss();
    }
  }, []);

  const handleChangeText = useCallback((value: string) => {
    updateInputState({ textComment: value });
  }, [updateInputState]);

  const handleSendMessageWrapper = useCallback(async () => {
    await handleSendMessage(textComment);
  }, [handleSendMessage, textComment]);
  const handleAddIconInput = (smile: string) => {
    updateUIState({ issmileSelect: false });
    updateInputState({ textComment: smile });
  }

  const handleDonateRef = () => {
    updateUIState({ isSheetOpen: true });
    donateSheetRef.current?.present();
  }

  // Cleanup pause timer on unmount
  useEffect(() => {
    return () => {
      pauseCleanup();
    };
  }, [pauseCleanup]);



  // Reset story loaded state when story changes - ensure immediate reset for smooth transitions
  useEffect(() => {
    const storyChangeStartTime = Date.now();


    const resetStartTime = Date.now();
    setIsStoryLoaded(false);
    progressAnim.stopAnimation();
    progressAnim.setValue(0);

    const shouldPause = !isActive;
    setPlaybackState(prev => ({
      ...prev,
      isPaused: shouldPause, // Pause if not active, play if active
      videoDuration: null,
      isMuted: prev.isMuted // Keep current mute state
    }));
    const resetEndTime = Date.now();
    const loadMarkStartTime = Date.now();
    setIsStoryLoaded(true);
    const loadMarkEndTime = Date.now();
    if (resetStoryState) {
      resetStoryState();
    }

    if (videoPlayerRef.current) {
      try {
        if (typeof videoPlayerRef.current.pause === 'function') {
          videoPlayerRef.current.pause();
        }
        if (typeof videoPlayerRef.current.stop === 'function') {
          videoPlayerRef.current.stop();
        }
        try {
          videoPlayerRef.current.seek(0);
        } catch (seekError) {
        }
        if (typeof videoPlayerRef.current.reset === 'function') {
          videoPlayerRef.current.reset();
        }
      } catch (error) {
      }
    }

    stopMusic?.();

    const timer = setTimeout(() => {
      const totalTime = Date.now() - storyChangeStartTime;
    }, 100);

    return () => {
      clearTimeout(timer);
      stopMusic?.();
    };
  }, [currentStoryIndex, activeStory?.content?.id, isActive, progressAnim, stopMusic, resetStoryState]);

  // Load privacy from API when story changes (for published stories)
  useEffect(() => {
    if (release && activeStory?.content?.story_id) {
      const { useRefectchStoryPrivacy } = require('services/stories/get-story-privacy-settings');
      if (!storyPrivacy && setStoryPrivacy) {
        setStoryPrivacy("everyone");
      }
    }
  }, [activeStory?.content?.story_id, release, storyPrivacy, setStoryPrivacy]);

  useEffect(() => {
    if (release && activeStory?.content?.story_id && setStoryPrivacy) {
      const { useRefectchStoryPrivacy } = require('services/stories/get-story-privacy-settings');
    }
  }, [activeStory?.content?.story_id, release, setStoryPrivacy]);

  useStoryEffects(
    isActive,
    activeStory,
    stories,
    currentStoryIndex,
    videoDuration,
    progressAnim,
    (paused: boolean) => updatePlaybackState({ isPaused: paused }),
    (duration: number | null) => updatePlaybackState({ videoDuration: duration }),
    (index: number | ((prev: number) => number)) => {
      const newIndex = typeof index === 'function' ? index(currentStoryIndex) : index;
      updateStoryState({ currentStoryIndex: newIndex });
    },
    onStoryIndexChange,
    playMusic,
    stopMusic,
    preloadNextMusic,
    preloadVideo,
    startAnimation,
    syncMusicWithVideo,
    reelPreviewMusic,
    music,
    handlePressIn,
    (width: number) => updateWindowState({ windowWidth: width }),
    (height: number) => updateWindowState({ windowHeight: height }),
    (show: boolean) => updateUIState({ showComments: show }),
    (open: boolean) => updateUIState({ isSheetOpen: open }),
    user,
    ownerUser,
    isStoryLoaded,
    isPaused,
    isSheetOpen
  );

  // Add video load timeout mechanism to prevent stuck state
  useEffect(() => {
    let timeoutId: NodeJS.Timeout;

    if (!isStoryLoaded && activeStory) {
      timeoutId = setTimeout(() => {
        setIsStoryLoaded(true);
        if (!isPaused) {
          const duration = videoDuration ? videoDuration * 1000 : MAX_PREVIEW_TIME;
          startAnimation(duration);
        }
      }, 5000); // 5 second timeout
    }

    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [isStoryLoaded, activeStory, isPaused, videoDuration, startAnimation]);

  // Track story view
  useEffect(() => {
    if (
      activeStory?.content?.story_id &&
      user?.user_id !== ownerUser?.user_id
    ) {
      handleViewStory(activeStory?.content?.story_id as unknown as string);
    }
  }, [activeStory?.content?.story_id, user?.user_id, ownerUser?.user_id, handleViewStory]);

  // Sheet open effect - only run when isSheetOpen actually changes
  const lastIsSheetOpenRef = useRef(isSheetOpen);
  useEffect(() => {
    if (isSheetOpen && !lastIsSheetOpenRef.current) {
      // Just opened: Pause instantly
      setIsPausedStable(true);
      progressAnim.stopAnimation();
      syncMusicWithVideo(false);
    } else if (!isSheetOpen && lastIsSheetOpenRef.current) {
      // Just closed: Resume instantly
      resumeStory();
    }
    lastIsSheetOpenRef.current = isSheetOpen;
  }, [isSheetOpen, resumeStory, setIsPausedStable, syncMusicWithVideo]);

  return (
    <SafeAreaView className='flex-1 bg-black-10' edges={['top', 'bottom']}>
      {isLoading && reel ? (
        <UploadProgressModal
          isVisible={isLoading}
          progress={uploadProgress}
          message={uploadMessage}
        />
      ) : isLoading ? (
        <LoadingModal />
      ) : (

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={
            IS_IOS
              ? (isReplyInputEnabled ? 88 : 24)
              : (isReplyInputEnabled ? 32 : 0)
          }
          style={{ flex: 1, position: 'relative' }}>
          <>
            {reelPreviewImage && !stories?.content &&
              <View className='w-full h-full' pointerEvents="box-none">
                {isVideo ? (
                  <StyledVideo
                    source={{ uri: reelPreviewImage }}
                    className='w-full h-full'
                    resizeMode='cover'
                    paused={true}
                    muted={true}
                    controls={false}
                    repeat={false}
                  />
                ) : (
                  <Image
                    source={{ uri: reelPreviewImage }}
                    className='w-full h-full'
                  />
                )}
                <StoryTexts texts={reel?.reel_images?.[0]?.texts as ReelTextsData[]} />
              </View>
            }
          </>
          <StoryEmojiPicker
            visible={isKeyboardVisible}
            onClose={handleKeyboardClose}
            onEmojiPress={handleClickReaction}
          />
          <StoryEmojiPicker
            visible={issmileSelect}
            onClose={handleKeyboardClose}
            onEmojiPress={handleAddIconInput}
          />
          <StoryContent
            activeStory={activeStory}
            currentStoryIndex={currentStoryIndex}
            isPaused={isPaused}
            isMuted={isMuted}
            music={music}
            release={release}
            videoPlayerRef={videoPlayerRef}
            onVideoLoad={handleVideoLoad}
            onVideoProgress={handleVideoProgress}
            onVideoError={handleVideoError}
            onVideoEnd={handleVideoEnd}
            onReplaceMusic={handleReplaceMusic}
            onDeleteMusic={handleDeleteMusic}
            editButtons={editButtons}
            onVideoReady={useCallback(() => {
            }, [])}
            onStoryLoaded={useCallback(() => {
              const loadedCallbackStart = Date.now();
              setIsStoryLoaded(prev => {
                if (!prev) {
                  const loadedCallbackEnd = Date.now();
                  return true;
                }
                return prev;
              });
            }, [])}
          />
          <StoryBottomBar
            release={release}
            user={user}
            ownerUser={ownerUser}
            textComment={textComment}
            hasText={hasText}
            storyPrivacy={localStoryPrivacy}
            commentRef={commentRef as React.RefObject<TextInput>}
            onTextChange={handleChangeText}
            onSendMessage={handleSendMessageWrapper}
            onEmojiPress={() => updateUIState({ issmileSelect: true })}
            onPrivacyPress={handlePrivacyFun}
            onStatusNavigation={handleStatusNavigation}
            capitalizeFirstLetter={capitalizeFirstLetter}
            hidePrivacyButton={route?.params?.storyIndex !== undefined}
          />
          <StoryProgressBars
            release={release}
            preview={preview}
            stories={stories}
            currentStoryIndex={currentStoryIndex}
            progressAnim={progressAnim}
          />
          <StoryTouchAreas
            reel={reel}
            onTapLeft={handleTapLeft}
            onTapRight={handleTapRight}
            onPressIn={handlePressIn}
            onPressOut={handlePressOutWithResume}
            getTouchAreaHeight={getTouchAreaHeight}
          />
          <StoryHeader
            release={release}
            preview={preview}
            user={user}
            ownerUser={ownerUser}
            activeStory={activeStory}
            hasMusicForCurrent={hasMusicForCurrent}
            isMuted={isMuted}
            reel={reel}
            onClose={() => {
              if (!release && !reel) {
                setTypeNotice('discard');
                updateUIState({ isVisibleNotice: true });
                return;
              }
              stopMusic();
              if (reel) {
                navigation.navigate('BottomTabs' as any, {
                  screen: 'ReelsStack' as any,
                } as any);
              } else {
                handleBack ? handleBack() : handleClose();
              }
            }}
            onMuteToggle={() => {
              updatePlaybackState({ isMuted: !isMuted });
              TrackPlayer.setVolume(isMuted ? 1 : 0);
            }}
            onMenuPress={handleMenuPress}
            onOtherUserMenuPress={handleotherUserMenu}
            onUnfollow={handleUnfollow}
            getTimeAgo={getTimeAgo}
          />

          {showStoryMenu && <StoryMenu onSettings={handleNavigation} onSave={handleSave} onDelete={() => {
            updateUIState({ deleteStoryView: true, showStoryMenu: false });
          }} />
          }
          {storyMenu && <StoryMenu onSettings={handleNavigation} onTurnOnNotification={handleToggleNotification} interaction onSave={handleSave}
            onHideAuthor={() => {
              updateUIState({ storyMenu: false, isVisibleHideAuthor: true });
            }}
            onNotInterested={handleNotInterested}
            onReport={handleOpenReportSheet}
          />
          }
          {
            showSaveConfirmation && <SaveConfirmation />
          }
          {
            deleteStoryView && <DeleteStoryModal
              onCancel={() => {
                updateUIState({ deleteStoryView: false });
              }}
              onDelete={() => {
                onDeletePress(currentStoryIndex);
                updateUIState({ deleteStoryView: false });
              }}
            />
          }
          {release && (
            <>
              <StoryActions
                release={release}
                user={user}
                ownerUser={ownerUser}
                activeStory={activeStory}
                currentStoryIndex={currentStoryIndex}
                onLikePress={onLikePress}
                onOpenComments={handleOpenSheet}
                onDonate={handleDonateRef}
                onShare={handleShareStory}
                getTouchAreaHeight={getTouchAreaHeight}
              />
              {archive && (
                <View
                  style={{ backgroundColor: COLORS.primaryBg }}
                  className='w-full h-[95px] absolute bottom-0 left-0 z-1000 px-5 pt-3'>
                  <TouchableOpacity
                    style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)' }}
                    className='flex-col items-center rounded-xl p-[11px]'
                    onPress={async () => {
                      await TrackPlayer.pause();
                      updatePlaybackState({ isPaused: true });
                      progressAnim.stopAnimation();
                      const storyId = activeStory?.content?.story_id;
                      if (storyId) {
                        navigation.navigate('StoryStats', {
                          storyId: storyId
                        });
                      }
                    }}>
                    <Text className='text-[15px] h-[21px] font-regular text-lm-primary'>
                      Statistics
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </>
          )}
          <StoryPublishSection
            release={release}
            stories={stories}
            postData={postData}
            reel={reel}
            currentStoryIndex={currentStoryIndex}
            selectedThumbnailIndex={selectedThumbnailIndex}
            storyPrivacy={localStoryPrivacy}
            PublishMultiRef={PublishMultiRef as React.RefObject<BottomSheetModal>}
            PrivacyModalRef={PrivacyModalRef as React.RefObject<BottomSheetModal>}
            onPublish={handlePressPublish}
            onPrivacyPress={() => {
              PrivacyModalRef.current?.present();
              updateUIState({ isSheetOpen: true });
            }}
            onThumbnailPress={(index) => {
              updateStoryState({ currentStoryIndex: index, selectedThumbnailIndex: index });
              progressAnim.setValue(0);
              updatePlaybackState({ videoDuration: null });
            }}
            onShowDeleteModal={() => updateUIState({ showDeleteFilesModal: true })}
            onRemoveStory={removeStory}
            capitalizeFirstLetter={capitalizeFirstLetter}
            setIsSheetOpen={(open: boolean) => updateUIState({ isSheetOpen: open })}
          />
          {showDeleteFilesModal && (
            <DeleteStoryFilesModal
              onCancel={() => updateUIState({ showDeleteFilesModal: false })}
              onDelete={() => {
                removeStory(currentStoryIndex);
                updateUIState({ showDeleteFilesModal: false });
              }}
            />
          )}
          {
            (!release || activeStory?.content?.story_id) &&
            <StoryPrivacyModal
              ref={PrivacyModalRef}
              storyId={activeStory?.content?.story_id || ""}
              isSheetOpen={isSheetOpen}
              onDismiss={() => updateUIState({ isSheetOpen: false })}
              setSelectedPrivacyOption={(value: string) => {
                setLocalStoryPrivacy(value);
                if (setStoryPrivacy) {
                  setStoryPrivacy(value);
                }
              }}
              isrelease={release}
              onApply={() => {
                updateUIState({ isSheetOpen: false });
                show({
                  message: "Story privacy updated successfully",
                  type: "success",
                  autoHide: true,
                  position: "center",
                  textWeight: "bold",
                  textColor: "white"
                });
              }}
            />
          }

          <ShareBottomSheet
            ref={PublishMultiRef}
            onPressPublish={handlePressPublish}
          />
          <ShareStoryActionSheet
            activeStory={activeStory}
            user={user}
            sheetRef={shareRef as React.RefObject<BottomSheetModal>}
            title='Share'
            storyId={activeStory?.content?.story_id ? parseFloat(activeStory.content.story_id) : null}
            isOpen={isSheetOpen}
            setIsOpen={(open: boolean) => updateUIState({ isSheetOpen: open })}
            photoLink={activeStory?.content?.uri || ''}
            // toggleFeedRepost={toggleFeedRepost}
            shareId={activeStory?.content?.story_id != null ? String(activeStory.content.story_id) : ''}
            refetch={() => { }}
            customLink={null}
          />
          {release && (
            <MenuSheet
              ref={menuSheetRef}
              height={storyBtns.length * 50}
              onSheetClose={() => updateUIState({ isSheetOpen: false })}>
              {storyBtns.map(btn => (
                <MenuSheetButton
                  key={btn.text}
                  icon={btn.icon}
                  text={btn.text}
                  onPress={btn.onPress}
                />
              ))}
            </MenuSheet>
          )}
          <CustomComments
            sheetRef={sheetRef as React.RefObject<BottomSheetModal>}
            contentType="story"
            contentId={activeStory?.content?.id != null ? Number(activeStory.content.id) : 0}
            isSheetOpen={isSheetOpen}
            onSheetClose={() => updateUIState({ isSheetOpen: false })}
            onDismiss={() => updateUIState({ isSheetOpen: false })}
            setIsSheetOpen={(open: boolean) => updateUIState({ isSheetOpen: open })}
            customHandleClose={handleKeyboardClose}
            allowComments={activeStory?.allow_comments as boolean}
            toggleCommentStory={toggleCommentStory}
          />
          <ReportActionSheet
            sheetRef={reportRef as React.RefObject<BottomSheetModal>}
            handleSendReport={handleSendReport}
            onCancel={() => updateUIState({ isSheetOpen: false })}
          />

          <DonateModal
            ref={donateSheetRef}
            recipientName={user?.username}
            recipientUserId={user?.user_id.toString()}
            recipientImage={user?.profile_photo}
            onDismiss={() => updateUIState({ isSheetOpen: false })}
          />

          <HideAuthorModal
            visible={isVisibleHideAuthor}
            title="You’ll remain subscribed, but their stories will be hidden from view"
            buttonLabel="Hide author’s stories"
            onConfirm={handleHideAuthorStory}
            onClose={() => {
              updateUIState({ isVisibleHideAuthor: false, isSheetOpen: false });
            }}
          />

          {typeNotice === 'discard' ? (
            <CancelPollReel
              isOpen={isVisibleNotice}
              setIsOpen={() => updateUIState({ isVisibleNotice: false })}
              handleDelete={() => {
                stopMusic();
                updateUIState({ isVisibleNotice: false });
                handleBack ? handleBack() : handleClose();
              }}
              title="Discard changes?"
              descr="If you return, changes will not be saved."
              btnText="Discard"
            />
          ) : (
            <NoticeModal
              isOpen={isVisibleNotice}
              setIsOpen={(open: boolean) => updateUIState({ isVisibleNotice: open })}
              title={
                typeNotice === 'delete'
                  ? 'You are going to delete your story. Are you sure?'
                  : 'You are going to hide this story. Are you sure?'
              }
              btnText={typeNotice === 'delete' ? 'DELETE' : 'HIDE'}
              handleBtnClick={
                typeNotice === 'delete' ? handleDeleteStory : handleHideStory
              }
              type='bad'
            />
          )}

          {!release && <MediaEditor
            visible={isMediaEditorVisible}
            onClose={() => {
              updateUIState({ isMediaEditorVisible: false });
              updateStoryState({ selectedMediaItem: null, currentMediaIndex: 0, gallerySelectedItems: [] });
            }}
            onSave={handleSaveEditedMedia}
            mediaItem={selectedMediaItem}
            mediaItems={gallerySelectedItems}       
            currentIndex={currentMediaIndex}     
            onNext={handleNextMedia}                 
            onPrevious={handlePreviousMedia}         
          />}

          {!release && <MusicActionSheet
            ref={StoryMusicModalRef}
            onDismiss={() => updateUIState({ isSheetOpen: false })}
            addMusicToStory={() => console.log('')}
            onMusicSelect={(musicUrl, musicData: { originalItem: EnergeticMusicItem; size?: number }) => {
              const originalItem = musicData.originalItem;
              const newMusic: StoryMusic = {
                id: generateUniqueId(),
                fileCopyUri: musicUrl ?? '',
                fileSize: musicData?.size || 0,
                fileName: originalItem?.name || 'unknown',
                type: (originalItem as any)?.type || 'audio/mpeg',
                uri: musicUrl,
                height: 1080,
                width: 1920,
                musicInfo: originalItem || [],
              };
              setMusic(newMusic);
              StoryMusicModalRef.current?.dismiss();
            }}
          />}
          <DownloadProgressModal
            visible={isDownloadingStory}
            progress={storyProgress}
            fileName={storyFileName}
            thumbnailUrl={activeStory?.content?.uri || activeStory?.content?.path}
            onCancel={cancelDownloadStory}
          />
        </KeyboardAvoidingView>
      )
      }
    </SafeAreaView >
  )
}

interface DownloadProgressModalProps {
  visible: boolean;
  progress: number;
  fileName?: string;
  thumbnailUrl?: string;
  onCancel?: () => void;
}

const DownloadProgressModal = React.memo(({ visible, progress, fileName, thumbnailUrl, onCancel }: DownloadProgressModalProps) => {
  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View
        style={{
          position: 'absolute',
          top: 140,
          left: 26,
          width: 350,
          zIndex: 10000,
          alignItems: 'center',
        }}
      >
        <View
          style={{
            width: '100%',
            height: 44,
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            borderRadius: 16,
            flexDirection: 'row',
            alignItems: 'center',
            overflow: 'hidden',
            paddingTop: 4,
            paddingBottom: 4,
            paddingLeft: 4,
            paddingRight: 2,
            borderWidth: 1,
            borderColor: 'rgba(255, 255, 255, 0.1)',
          }}
        >
          {/* Progress Fill Background */}
          <View
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              bottom: 0,
              width: `${progress}%`,
              backgroundColor: 'rgba(255, 255, 255, 0.15)',
            }}
          />

          {/* Thumbnail */}
          {thumbnailUrl ? (
            <Image
              source={{ uri: thumbnailUrl }}
              style={{ width: 36, height: 36, borderRadius: 12, marginRight: 12, backgroundColor: '#333' }}
              resizeMode="cover"
            />
          ) : (
            <View style={{ width: 36, height: 36, borderRadius: 12, marginRight: 12, backgroundColor: '#444' }} />
          )}

          {/* Text Content */}
          <View style={{ flex: 1, justifyContent: 'center' }}>
            <Text style={{ color: 'white', fontSize: 13, fontWeight: '500' }}>
              Downloading...
            </Text>
          </View>

          {/* Close Button */}
          <TouchableOpacity onPress={onCancel} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} style={{ padding: 4 }}>
            <CloseIcon width={16} height={16} color="rgba(255, 255, 255, 0.6)" />
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
});

export default PreviewStory;
