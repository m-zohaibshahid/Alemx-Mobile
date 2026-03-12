import { ElementChildrenType } from '@app/wallet/common/types';
import { AppColorValue } from '@app/wallet/common/theme';

export type AppScreenProps = {
  children: ElementChildrenType;
  backgroundColor?: AppColorValue;
  noScroll?: boolean;
  withHeader?: boolean;
  title?: string;
  isLoading?: boolean;
  paddingBottom?: number;
  showBackArrow?: boolean;
  onBackPress?: () => void;
};
