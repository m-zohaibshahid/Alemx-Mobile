import React, { useMemo } from 'react';
import { useNavigation } from '@react-navigation/native';
import type { NavigationProp } from '@react-navigation/native';
import { ReelsData } from 'types/services/reels';

// Icons
import AddCircleIcon from 'assets/svgs/add-circle.svg';
import SaveReelsIcon from 'assets/svgs/save-reels.svg';
import DislikeReelsIcon from 'assets/svgs/dislike-reels.svg';
import DownloadReelsIcon from 'assets/svgs/download-reels.svg';
import SettingsReelsIcon from 'assets/svgs/settings-reel.svg';
import RepostReelsIcon from 'assets/svgs/report-reels.svg';

export interface DropDownReelsType {
  title: string;
  svg?: React.JSX.Element;
  onPress: () => void;
  customColor?: string;
}

interface UseMenuTypesProps {
  activeItem: ReelsData | null;
  storedReels: ReelsData[];
  handlePressOutside: () => void;
  handleFetchShareLinkToStory: (item: ReelsData) => void;
  handleAddToBookmarksReel: (reelId: string) => void;
  handleNotInterestedReel: (reelId: string) => void;
  handleOpenSheetReport: () => void;
  handleDownloadReel: (url: string) => void;
}

// Memoized function to check if item is saved
const getActiveItemIsSaved = (
  activeItem: ReelsData | null,
  storedReels: ReelsData[]
): boolean => {
  if (!activeItem) return false;
  const found = storedReels.find(r => r.reel_id === activeItem.reel_id);
  if (typeof found?.is_saved === 'boolean') return found.is_saved;
  return !!activeItem.is_saved;
};

export function useMenuTypes({
  activeItem,
  storedReels,
  handlePressOutside,
  handleFetchShareLinkToStory,
  handleAddToBookmarksReel,
  handleNotInterestedReel,
  handleOpenSheetReport,
  handleDownloadReel
}: UseMenuTypesProps) {
  const navigation = useNavigation<NavigationProp<any>>();

  // Memoize the saved state check
  const isSaved = useMemo(
    () => getActiveItemIsSaved(activeItem, storedReels),
    [activeItem, storedReels]
  );

  const menuTypes: DropDownReelsType[] = useMemo(
    () => [
      {
        title: 'Add to story',
        svg: <AddCircleIcon />,
        onPress: () => {
          handlePressOutside();
          if (activeItem) {
            handleFetchShareLinkToStory(activeItem);
          }
        }
      },
      {
        title: 'Save to device',
        svg: <DownloadReelsIcon />,
        onPress: () => {
          handlePressOutside();
          if (activeItem?.reel_images[0]?.images.image_url && handleDownloadReel) {
            handleDownloadReel(activeItem.reel_images[0].images.image_url);
          }
        }
      },
      {
        title: isSaved
          ? 'Remove from bookmarks'
          : 'Add to bookmarks',
        svg: <SaveReelsIcon />,
        onPress: () => {
          if (activeItem?.reel_id) {
            handleAddToBookmarksReel(activeItem.reel_id);
          }
          handlePressOutside();
        }
      },
      {
        title: 'NOT_INTERESTED',
        svg: <DislikeReelsIcon />,
        onPress: () => {
          if (activeItem?.reel_id) {
            handleNotInterestedReel(activeItem.reel_id);
          }
        }
      },
      {
        title: 'Settings',
        svg: <SettingsReelsIcon />,
        onPress: () => {
          handlePressOutside();
          navigation.navigate('ReelsSettings' as any);
        }
      },
      {
        title: 'Report',
        svg: <RepostReelsIcon color="#ff8000" />,
        onPress: () => {
          handlePressOutside();
          handleOpenSheetReport();
        },
        customColor: 'text-[#ff8000]'
      }
    ],
    [
      activeItem,
      isSaved,
      handlePressOutside,
      handleFetchShareLinkToStory,
      handleAddToBookmarksReel,
      handleNotInterestedReel,
      handleOpenSheetReport,
      handleDownloadReel,
      navigation
    ]
  );

  return menuTypes;
}

