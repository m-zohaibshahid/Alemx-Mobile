export const ANIMATE_OPACITY_PROPS = {
  from: {
    opacity: 0,
  },
  animate: {
    opacity: 1,
  },
  transition: {
    type: 'timing',
    duration: 500,
  },
  exit: {
    opacity: 0,
  },
} as const;
