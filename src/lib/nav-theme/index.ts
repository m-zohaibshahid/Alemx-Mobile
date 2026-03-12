import { DefaultTheme } from '@react-navigation/native';
import { COLORS } from 'lib/colors';

export const NAVIGATION_THEME = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: COLORS.primaryBg,
  },
};
