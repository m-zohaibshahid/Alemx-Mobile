import { useState, useEffect, useRef, useMemo } from 'react';
import { type CategoryData, type GlobalSettings } from 'services/user/notification-settings-api';
import { useNotificationCategories } from 'services/user/use-notification-settings';

// Map API category IDs to UI category IDs
const CATEGORY_ID_MAP: Record<number, string> = {
  1: 'followers',
  2: 'messages',
  3: 'posts',
  4: 'stories',
  5: 'reels',
  6: 'stars',
  7: 'paid_attention'
};

// Map API subtype names to UI subtype IDs
const SUBTYPE_NAME_MAP: Record<string, string> = {
  follow_requests: 'follow_requests',
  new_followers: 'new_followers',
  follow_suggestions: 'follow_suggestions',
  accepted_requests: 'accepted_requests',
  milestones: 'milestones',
  new_messages: 'direct_messages',
  unread_messages: 'group_messages',
  reactions: 'message_requests',
  new_comments: 'comments',
  mentions: 'mentions',
  likes: 'likes',
  shares: 'reel_shares',
  reposts: 'reel_shares',
  replies: 'story_replies',
  story_likes: 'story_reactions',
  stars_received: 'stars_received',
  revenue_stats: 'stars_received',
  paid_messages: 'paid_messages',
  paid_replies: 'paid_messages',
  paid_audio_calls: 'purchased_content',
  paid_video_calls: 'purchased_content',
  watch_earn: 'purchased_content'
};

export interface UICategory {
  id: string;
  title: string;
  categoryId: number; // API category ID
  categoryEnabled: boolean;
  subtypes: UISubtype[];
}

export interface UISubtype {
  id: string;
  title: string;
  subtypeId: number; // API subtype ID
  enabled: boolean;
}

export const useNotificationSettings = () => {
  // Use TanStack Query hook which handles caching
  const { data: response, isLoading, refetch } = useNotificationCategories();
  
  const [categories, setCategories] = useState<UICategory[]>([]);
  const categoriesRef = useRef<CategoryData[]>([]);
  const globalSettingsRef = useRef<GlobalSettings | null>(null);

  useEffect(() => {
    if (response?.success && response.data?.categories) {
      categoriesRef.current = response.data.categories;
      globalSettingsRef.current = response.data.global_settings;

      // Transform API data to UI format
      const uiCategories: UICategory[] = response.data.categories.map(
        (catData: CategoryData) => {
          const uiCategoryId = CATEGORY_ID_MAP[catData.category.id] || `category_${catData.category.id}`;

          const uiSubtypes: UISubtype[] = catData.subtypes.map((subtype) => {
            // Map subtype name to UI subtype ID
            const uiSubtypeId =
              SUBTYPE_NAME_MAP[subtype.name] || `subtype_${subtype.id}`;

            return {
              id: uiSubtypeId,
              title: subtype.display_name,
              subtypeId: subtype.id,
              enabled: subtype.enabled
            };
          });

          return {
            id: uiCategoryId,
            title: catData.category.display_name,
            categoryId: catData.category.id,
            categoryEnabled: catData.category_enabled,
            subtypes: uiSubtypes
          };
        }
      );

      setCategories(uiCategories);
    }
  }, [response]);

  const getCategoryById = (id: string | number): UICategory | null => {
    // Support both string (UI ID) and number (API category ID)
    if (typeof id === 'number') {
      return categories.find((cat) => cat.categoryId === id) || null;
    }
    return categories.find((cat) => cat.id === id) || null;
  };

  const getCategoryDataById = (categoryId: number): CategoryData | null => {
    return categoriesRef.current.find((cat) => cat.category.id === categoryId) || null;
  };

  return {
    categories,
    isLoading,
    getCategoryById,
    getCategoryDataById,
    categoriesRef,
    globalSettings: globalSettingsRef.current,
    refreshCategories: refetch
  };
};
