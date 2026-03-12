import { RouteProp, getFocusedRouteNameFromRoute } from '@react-navigation/native';
import type { BottomTabsParamList } from 'types/navigation';


const HIDE_TABBAR_SCREENS = [
  'PostDetails',
];

export function checkShowTabBar(route: RouteProp<BottomTabsParamList, any>) {
  const routeName = getFocusedRouteNameFromRoute(route) ?? '';

  if (HIDE_TABBAR_SCREENS.includes(routeName)) {
    return {
      tabBarStyle: {
        display: 'none' as const,
      }
    }
  } else {
    return {}
  }
}
