import React, {
  isValidElement,
  cloneElement,
  FC,
  useCallback,
  useMemo,
  useState,
  ReactElement
} from 'react';
import { AppText, AppView } from '@app/wallet/common/components';
import { Tooltip } from '@app/wallet/components/AmountValue/AmountTooltip';
import { formatNumber } from '@app/wallet/common/utils/number';

export const AmountValue: FC<{
  symbol?: string;
  value: string | number;
  hideNegative?: boolean;
  Component?: ReactElement;
  hideTooltip?: boolean;
}> = ({ value, Component, hideNegative, hideTooltip, symbol }) => {
  const [isTooltipShown, setIsTooltipShown] = useState(false);

  const toggleTooltip = useCallback(() => {
    setIsTooltipShown(prevState => !prevState);
  }, []);

  const closeTooltip = useCallback(() => {
    setIsTooltipShown(false);
  }, []);

  const decimals = useMemo(
    () => value.toString().split('.')[1]?.length || 3,
    [value]
  );

  const content =
    decimals >= 4
      ? `${formatNumber(Number(value), undefined, 2, 4)}...${
          symbol ? ` ${symbol}` : ''
        }`
      : `${formatNumber(Number(value), undefined, 2, 4)}${
          symbol ? ` ${symbol}` : ''
        }`;

  const renderedComponent = isValidElement(Component) ? (
    cloneElement(Component, {
      // @ts-expect-error
      onPress: !hideTooltip && decimals >= 4 ? toggleTooltip : undefined,
      children: Number(value) >= 0 ? content : hideNegative ? '--' : content
    })
  ) : (
    <AppText
      onPress={!hideTooltip && decimals >= 4 ? toggleTooltip : undefined}
      ellipsizeMode='middle'
      numberOfLines={1}>
      {content}
    </AppText>
  );

  return (
    <>
      {isTooltipShown && (
        <AppView top={-30} position='absolute'>
          <Tooltip closeTooltip={closeTooltip} value={value.toString()} />
        </AppView>
      )}
      {renderedComponent}
    </>
  );
};
