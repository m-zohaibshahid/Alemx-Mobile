import React, { FC } from 'react';
import { AppText, AppTouchable, AppIcon } from '@app/wallet/common/components';

import { AppActivityIndicator } from '../AppActivityIndicator/AppActivityIndicator';

import { AppButtonProps } from './types';
import { useAppButton } from './useAppButton';

const iconMargin = 5;

export const AppButton: FC<AppButtonProps> = React.memo((props) => {
  const {
    title,
    disabled,
    isLoading,
    textStyle = 'medium_14_20',
    textColor,
    fontSize,
    fontWeight,
    onPress,
    leftIcon,
    rightIcon,
  } = props;
  const { containerProps, textProps, theme } = useAppButton(props);

  const iconHeight = (theme.text[textStyle].fontSize ?? 0) * 0.9;

  const combinedTextProps = {
    ...textProps,
    textStyle,
    // Override color if textColor prop is provided
    ...(textColor && { color: textColor }),
    // Override fontSize if fontSize prop is provided
    ...(fontSize && { fontSize }),
    // Override fontWeight if fontWeight prop is provided
    ...(fontWeight && { fontWeight }),
  };

  return (
    <AppTouchable
      {...containerProps}
      onPress={onPress}
      disabled={disabled || isLoading}
      justifyContent="center"
      alignItems="center"
      flexDirection="row"
      {...props}
    >
      {leftIcon && (
        <AppIcon
          name={leftIcon}
          marginRight={iconMargin}
          color={textProps.color}
        />
      )}
      {!!title && (
        <AppText {...combinedTextProps} textStyle={textStyle} textAlign="center">
          {title}
        </AppText>
      )}
      {rightIcon && (
        <AppIcon
          name={rightIcon}
          height={iconHeight}
          marginLeft={iconMargin}
          stroke={textProps.color}
        />
      )}
      {isLoading && <AppActivityIndicator absoluteFill size="small" />}
    </AppTouchable>
  );
});
