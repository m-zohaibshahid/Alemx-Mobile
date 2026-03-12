import React, { useMemo } from 'react';
import { useNavigation } from '@react-navigation/native';
import TrackPlayer from 'react-native-track-player';
import type { NavigationProp } from '@react-navigation/native';

// Icons
import LikeReelsIcon from 'assets/svgs/like-reels.svg';
import FriendsReelsIcon from 'assets/svgs/friends-reels.svg';
import MyReelsIcon from 'assets/svgs/my-reels.svg';
import NearMeReelIcon from 'assets/svgs/nearMeReelIcon.svg'
export interface DropDownReelsType {
  title: string;
  svg?: React.JSX.Element;
  onPress: () => void;
  customColor?: string;
}

interface UseSortTypesProps {
  setFeedType: (type: 'recommended' | 'friends' | 'near_me') => void;
  setStoredReels: React.Dispatch<React.SetStateAction<any[]>>;
  handlePressOutside: () => void;
  setActiveSort: React.Dispatch<React.SetStateAction<{ title: string; svg: React.JSX.Element }>>;
  setIsVisibleSort?: (value: boolean) => void;
}

export function useSortTypes({
  setFeedType,
  setStoredReels,
  handlePressOutside,
  setActiveSort,
  setIsVisibleSort
}: UseSortTypesProps) {
  const navigation = useNavigation<NavigationProp<any>>();

  const sortTypes: DropDownReelsType[] = useMemo(
    () => [
      {
        title: 'RECOMMENDED',
        svg: <LikeReelsIcon />,
        onPress: () => {
          setFeedType('recommended');
          setActiveSort({
            title: 'RECOMMENDED',
            svg: <LikeReelsIcon />
          });
          setStoredReels([]);
          // Close the sort modal after a small delay to ensure state updates
          setTimeout(() => {
            if (setIsVisibleSort) {
              setIsVisibleSort(false);
            } else {
              handlePressOutside();
            }
          }, 0);
        }
      },
      {
        title: 'People I Follow',
        svg: <FriendsReelsIcon />,
        onPress: () => {
          setFeedType('friends');
          setActiveSort({
            title: 'People I Follow',
            svg: <FriendsReelsIcon />
          });
          setStoredReels([]);
          // Close the sort modal after a small delay to ensure state updates
          setTimeout(() => {
            if (setIsVisibleSort) {
              setIsVisibleSort(false);
            } else {
              handlePressOutside();
            }
          }, 0);
        }
      },
      {
        title: 'Near Me',
        svg: <NearMeReelIcon />,
        onPress: () => {
          setFeedType('near_me');
          setActiveSort({
            title: 'Near Me',
            svg: <NearMeReelIcon />
          });
          setStoredReels([]);
          // Close the sort modal after a small delay to ensure state updates
          setTimeout(() => {
            if (setIsVisibleSort) {
              setIsVisibleSort(false);
            } else {
              handlePressOutside();
            }
          }, 0);
        }
      },
      {
        title: 'MY_REELS',
        svg: <MyReelsIcon />,
        onPress: () => {
          TrackPlayer.pause();
          // Close the sort modal and navigate immediately
          if (setIsVisibleSort) {
            setIsVisibleSort(false);
          } else {
            handlePressOutside();
          }
          // Navigate immediately without delay to prevent splash
          navigation.navigate('MyReels', {
            isRefetch: true,
            returnFromMyReels: true
          } as any);
        }
      }
    ],
    [setFeedType, setStoredReels, handlePressOutside, setActiveSort, setIsVisibleSort, navigation]
  );

  return sortTypes;
}

