export const ButtonStyles = {
  'primary': {
    touchable: 'bg-red',
    text: 'text-white',
  },
  'secondary': {
    touchable: 'bg-secondary-bg',
    text: 'text-white',
  },
  'primary-outlined': {
    touchable: 'border border-primary',
    text: 'text-white',
  },
  'error': {
    touchable: 'bg-red',
    text: 'text-white',
  }
} as const;

export const ButtonSizeStyles = {
  small: {
    touchable: 'h-12',
    text: 'text-[15px]',
  },
  medium: {
    touchable: 'h-14',
    text: 'text-lg',
  },
} as const;
