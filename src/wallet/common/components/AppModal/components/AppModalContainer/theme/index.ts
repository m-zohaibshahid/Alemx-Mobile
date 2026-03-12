import { AppColorScheme } from '@app/wallet/common/theme/types';

import { ModalTheme } from './types';

export const getModalContainerTheme = (colors: AppColorScheme): ModalTheme => ({
  backdropColor: colors.modalOverlay,
});
