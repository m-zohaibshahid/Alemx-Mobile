import { FC, useEffect, useState, useMemo, useCallback, ReactNode } from 'react';
import { useAppTheme } from '@app/wallet/common/theme';
import { AppTabProps, TabRenderFunction } from '@app/wallet/common/components/AppTab/types';
import {
  AppText,
  AppTouchable,
  AppView
} from '@app/wallet/common/components';

// Check if child is a render function
const isRenderFunction = (child: unknown): child is TabRenderFunction => {
  return typeof child === 'function';
};

export const AppTab: FC<AppTabProps> = ({ tabs, children, onTabChange }) => {
  const { colors } = useAppTheme();
  const [activeTab, setActiveTab] = useState(0);
  // Track which tabs have been visited to enable lazy loading
  const [visitedTabs, setVisitedTabs] = useState<Set<number>>(() => new Set([0]));
  // NOTE: avoid caching rendered React nodes here because that freezes
  // the child's props/closures. We still track visited tabs for lazy
  // creation, but always evaluate the child when rendering so updates
  // (for example data fetched after mount) propagate correctly.

  useEffect(() => {
    onTabChange?.(activeTab);
    // Mark tab as visited when it becomes active
    setVisitedTabs(prev => {
      if (prev.has(activeTab)) return prev;
      const next = new Set(prev);
      next.add(activeTab);
      return next;
    });
  }, [activeTab, onTabChange]);

  // Get tab content - only creates when first visited. Do NOT cache the
  // evaluated React node, because that can prevent updates when props
  // (like fetched data) change. We still respect lazy creation by
  // returning null for not-yet-visited tabs.
  const getTabContent = useCallback((index: number): ReactNode => {
    if (!visitedTabs.has(index)) return null;

    const child = children[index];
    // If it's a render function, call it to get the content; otherwise
    // return the child element directly so React can update it when props
    // change.
    return isRenderFunction(child) ? child() : child;
  }, [children, visitedTabs]);

  return (
    <>
      <AppView
        borderWidth={1}
        borderColor={colors.inputBorderColor}
        borderRadius={8}
        height={40}
        width='100%'
        justifyContent='space-evenly'
        alignItems='center'
        flexDirection='row'
        padding={3}
        marginVertical={12}
        backgroundColor={colors.primaryLightColor}>
        {tabs.map((item, index) => (
          <AppTouchable
            key={item}
            borderRadius={4}
            onPress={() => setActiveTab(index)}
            flex={1}
            height='100%'
            alignItems='center'
            justifyContent='center'
            backgroundColor={
              index === activeTab ? colors.buttonPrimary : colors.transparent
            }>
            <AppText
              color={
                index === activeTab ? colors.white : colors.inputItemColor
              }>
              {item}
            </AppText>
          </AppTouchable>
        ))}
      </AppView>
      <AppView flex={1}>
        {children.map((_, index) => (
          <AppView
            key={index}
            flex={1}
            style={{ display: index === activeTab ? 'flex' : 'none' }}
          >
            {getTabContent(index)}
          </AppView>
        ))}
      </AppView>
    </>
  );
};
