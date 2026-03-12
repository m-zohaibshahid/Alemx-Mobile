import {
  type RouteProp,
  getFocusedRouteNameFromRoute
} from '@react-navigation/native';
import type { BottomTabsParamList } from 'types/navigation';

// Chat routes that hide the bottom tab bar when focused inside ChatsStack.
// (Messages and chat profile/group screens now live on root stack and are not in this list.)
export const HIDE_TABBAR_CHATS_ROUTE_NAMES: string[] = [];

// All wallet routes that should hide the tab bar (everything except main Wallet screen)
export const HIDE_TABBAR_WALLET_ROUTE_NAMES = [
  'WalletDetails',
  'Deposit',
  'DepositDetails',
  'Withdraw',
  'WithdrawDetails',
  'History',
  'TransactionDetails',
  'TransferUser',
  'TransferAsset',
  'TransferDetails',
  'Swap',
  'SwapAssets',
  'KYC',
  'EarningHistory'
];

export function showTabBarOnWallet(
  route: RouteProp<BottomTabsParamList, 'WalletStack'>
) {
  const routeName = getFocusedRouteNameFromRoute(route) ?? '';

  if (HIDE_TABBAR_WALLET_ROUTE_NAMES.includes(routeName)) {
    return {
      tabBarStyle: {
        display: 'none' as const
      }
    };
  } else {
    return {};
  }
}

export function showTabBarOnChats(
  route: RouteProp<BottomTabsParamList, 'ChatsStack'>
) {
  const routeName = getFocusedRouteNameFromRoute(route) ?? '';

  if (HIDE_TABBAR_CHATS_ROUTE_NAMES.includes(routeName)) {
    return {
      tabBarStyle: {
        display: 'none' as const
      }
    };
  } else {
    return {};
  }
}

export function showTabBarOnReels(
  route: RouteProp<BottomTabsParamList, 'ReelsStack'>
) {
  const routeName = getFocusedRouteNameFromRoute(route) ?? '';

  if (HIDE_TABBAR_CHATS_ROUTE_NAMES.includes(routeName)) {
    return {
      tabBarStyle: {
        display: 'none' as const
      }
    };
  } else {
    return {};
  }
}
