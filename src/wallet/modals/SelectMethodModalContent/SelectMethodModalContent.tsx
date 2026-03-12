import { useAppTheme } from '@app/wallet/common/theme';
import { FC, useCallback } from 'react';
import {
  AppIcon,
  AppText,
  AppTouchable,
  AppView,
  useAppBottomDrawer
} from '@app/wallet/common/components';
import {
  SelectMethodModalContentProps,
  SelectMethodModalItem
} from '@app/wallet/modals/SelectMethodModalContent/types';
import CloseIcon from '../../../../assets/svgs/close.svg';

const ModalItem: FC<SelectMethodModalItem> = ({
  icon,
  action,
  title,
  subtitle,
  disabled
}) => {
  const { closeBottomDrawer } = useAppBottomDrawer();
  const { colors } = useAppTheme();

  const onPress = useCallback(() => {
    closeBottomDrawer();
    action();
  }, [action, closeBottomDrawer]);

  return (
    <AppTouchable
      opacity={disabled ? 0.5 : 1}
      disabled={disabled}
      flexDirection='row'
      padding={10}
      borderRadius={8}
      onPress={onPress}
      height={80}
      width='100%'
      borderColor={colors.inputBorderColor}
      overflow='hidden'
      backgroundColor={colors.primaryLightColor}
      borderWidth={1}
    >
      <AppIcon marginRight={10} name={icon} color={colors.white} />
      <AppView justifyContent='space-between' flex={1}>
        <AppText textStyle='medium_14_20'>{title}</AppText>
        <AppText textStyle='regular_12_18' color={colors.inputLabelColor}>
          {subtitle}
        </AppText>
      </AppView>
      <AppIcon
        marginLeft={10}
        alignSelf='center'
        name='ChevronRight'
        color={colors.inputLabelColor}
      />
    </AppTouchable>
  );
};

export const SelectMethodModalContent: FC<SelectMethodModalContentProps & { onClose?: () => void }> = ({
  items,
  onClose
}) => {
  const { colors } = useAppTheme();
  return (
    <AppView marginBottom={30} gap={10} justifyContent='space-between'>
      {onClose && (
        <AppTouchable
          onPress={onClose}
          style={{ position: 'absolute', top: -50, right: 0, zIndex: 10 }}
          padding={10}
        >
          <CloseIcon width={24} height={24} fill={colors.inputLabelColor} />
        </AppTouchable>
      )}
      <AppView gap={10}>
        {items.map((item, idx) => (
          <AppView key={item.title} marginBottom={idx < items.length - 1 ? 0 : 0}>
            <ModalItem {...item} />
          </AppView>
        ))}
      </AppView>
    </AppView>
  );
};
