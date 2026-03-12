import { useRef } from 'react';

export function useCommentsLikeTracking() {
  // Track like/dislike clicks and initial state for comments
  const commentClickCountsRef = useRef(new Map<number, number>());
  const commentInitialStateRef = useRef(new Map<number, boolean>());
  
  // Track like/dislike clicks and initial state for replies
  const replyClickCountsRef = useRef(new Map<number, number>());
  const replyInitialStateRef = useRef(new Map<number, boolean>());

  return {
    commentClickCountsRef,
    commentInitialStateRef,
    replyClickCountsRef,
    replyInitialStateRef
  };
}

