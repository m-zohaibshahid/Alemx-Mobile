import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { 
  getNotificationCategories, 
  getNotificationPreferences 
} from './notification-settings-api';

/**
 * Hook to fetch notification categories and global settings
 * Results are cached in TanStack Query
 */
export function useNotificationCategories() {
  return useQuery({
    queryKey: [QUERY_KEYS.notificationCategories],
    queryFn: getNotificationCategories,
    staleTime: 5 * 60 * 1000, // 5 minutes cache
  });
}

/**
 * Hook to fetch user's specific notification preferences
 * Results are cached in TanStack Query
 */
export function useNotificationPreferences() {
  return useQuery({
    queryKey: [QUERY_KEYS.notificationPreferences],
    queryFn: getNotificationPreferences,
    staleTime: 5 * 60 * 1000, // 5 minutes cache
  });
}
