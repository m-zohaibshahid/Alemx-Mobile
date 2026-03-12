import { CoreReduxState } from '@app/wallet/common/redux/types';

export const selectIsDarkMode = ({ theme }: CoreReduxState) =>
  theme.isDarkTheme;
