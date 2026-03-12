import { AppIcon } from '@app/wallet/common/components/AppIcon/AppIcon';
import { AppView } from '@app/wallet/common/components/AppView/AppView';
import { useAppTheme } from '@app/wallet/common/theme';
import React, { FC } from 'react';

export const AppCheckMark: FC<{ isChecked: boolean | undefined }> = ({
  isChecked,
}) => {
  const { checkBox } = useAppTheme();

  return (
    <AppView
      flexDirection="row"
      alignItems="center"
      justifyContent="center"
      {...checkBox.box}
      width={checkBox.box.height}
      {...(isChecked ? checkBox.checked : checkBox.unchecked)}
    >
      {isChecked && <AppIcon name="Check" stroke={checkBox.icon.color} />}
    </AppView>
  );
};
