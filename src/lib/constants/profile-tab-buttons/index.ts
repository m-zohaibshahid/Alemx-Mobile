import type { ComponentType } from 'react';
import PostsIcon from 'assets/svgs/postIcon.svg';
import StoriesIcon from 'assets/svgs/play.svg';
import ReelsIcon from 'assets/svgs/reelsIcon.svg';
type ProfileTabButton = {
  id: number;
  text: string;
  icon?: ComponentType<any>; // pass the component, render later
};

export const PROFILE_TAB_BUTTONS: ProfileTabButton[] = [
  { id: 0, text: 'Posts', icon: PostsIcon },
  { id: 2, text: 'Stories', icon: StoriesIcon },
  { id: 3, text: 'Reels', icon: ReelsIcon },
];