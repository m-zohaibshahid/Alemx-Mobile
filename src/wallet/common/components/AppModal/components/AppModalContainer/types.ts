import { ElementChildrenType } from '@app/wallet/common/types';
import { AppViewProps } from '@app/wallet/common/components/AppView/types';

import { AppModalType } from '../../constants';

export type AppModalContainerProps = {
  children: ElementChildrenType;
  type: AppModalType.Container;
  safeTop?: boolean;
  safeBottom?: boolean;
  justifyContent?: AppViewProps['justifyContent'];
  alignItems?: AppViewProps['alignItems'];
};
