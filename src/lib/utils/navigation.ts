import { createNavigationContainerRef } from '@react-navigation/native';
import type { RootStackParamList } from 'types/navigation';


export const navigationRef = createNavigationContainerRef<RootStackParamList>();

export function getCurrentScreen() {
  if (navigationRef.isReady()) {
    function findCurrentRoute(routes: any) {
       const route = routes[routes.length - 1];
       if (route.state) {
          return findCurrentRoute(route.state.routes);
       }
       return route.name;
    };

    const state = navigationRef.getState();
    return findCurrentRoute(state.routes);
  }
}