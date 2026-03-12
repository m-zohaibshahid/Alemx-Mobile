import { ElementChildrenType } from '@app/wallet/common/types';
import { ReactNode } from 'react';

// Render function type for lazy tab content
export type TabRenderFunction = () => ReactNode;

export type AppTabProps = {
  // Support both direct elements and render functions for lazy loading
  children: ElementChildrenType[] | TabRenderFunction[];
  tabs: string[];
  onTabChange?: (index: number) => void;
};
