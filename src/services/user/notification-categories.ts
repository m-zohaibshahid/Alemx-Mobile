import client from 'lib/utils/client';

export interface NotificationSubtype {
  id: number;
  category_id: number;
  name: string;
  display_name: string;
  icon: string;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  enabled: boolean;
}

export interface NotificationCategory {
  id: number;
  name: string;
  display_name: string;
  icon: string;
  is_active: boolean;
  sort_order: number;
  created_at: string;
}

export interface UserPreference {
  category_id: number;
  subtype_id: number | null;
  enabled: boolean;
  frequency: string | null;
  priority_level: string | null;
  batch_notifications: boolean | null;
  max_per_hour: number | null;
  quiet_hours_start: string | null;
  quiet_hours_end: string | null;
  created: number;
  updated: number;
}

export interface CategoryData {
  category: NotificationCategory;
  subtypes: NotificationSubtype[];
  user_preferences: UserPreference[];
  category_enabled: boolean;
}

export interface GlobalSettings {
  in_app_notifications: boolean;
  push_notifications: boolean;
  email_notifications: boolean;
  sound_enabled: boolean;
  vibration_enabled: boolean;
  show_preview: boolean;
  group_notifications: boolean;
  quiet_mode_enabled: boolean;
  marketing_notifications: boolean;
  created: number;
  updated: number;
}

export interface NotificationCategoriesResponse {
  success: boolean;
  data: {
    categories: CategoryData[];
    global_settings: GlobalSettings;
  };
}

// Mapping from UI element names to API category and subtype IDs
export const UI_TO_API_MAPPING = {
  'Likes': { category_id: 3, subtype_id: 11 }, // Posts -> Likes
  'New comments': { category_id: 3, subtype_id: 9 }, // Posts -> New Comments
  'Replies on my comments': { category_id: 3, subtype_id: 9 }, // Posts -> New Comments (same as new comments)
  'Somebody mentioned me': { category_id: 3, subtype_id: 10 }, // Posts -> Mentions
  'Reactions to my posts': { category_id: 3, subtype_id: 11 }, // Posts -> Likes (same as likes)
  'New subscribers': { category_id: 1, subtype_id: 2 } // Followers -> New Followers
} as const;

export async function getNotificationCategories(): Promise<NotificationCategoriesResponse> {
  try {
    const response = await client.get('/notification-settings/categories');
    return response.data;
  } catch (error) {
    console.error("Error fetching notification categories:", error);
    throw error;
  }
}

// Helper function to get the enabled status for a specific UI element
export function getNotificationStatus(
  categoriesData: CategoryData[],
  uiElementName: keyof typeof UI_TO_API_MAPPING
): boolean {
  const mapping = UI_TO_API_MAPPING[uiElementName];
  if (!mapping) {
    console.warn(`No mapping found for UI element: ${uiElementName}`);
    return false;
  }

  // Standard handling for notification types
  const category = categoriesData.find(cat => cat.category.id === mapping.category_id);
  if (!category) {
    console.warn(`Category not found for ID: ${mapping.category_id}`);
    return false;
  }

  // Check if category is enabled
  if (!category.category_enabled) {
    return false;
  }

  // Find the subtype
  const subtype = category.subtypes.find(sub => sub.id === mapping.subtype_id);
  if (!subtype) {
    console.warn(`Subtype not found for ID: ${mapping.subtype_id}`);
    return false;
  }

  // Check if subtype is active
  if (!subtype.is_active) {
    return false;
  }

  // Find user preference for this subtype
  const userPreference = category.user_preferences.find(
    pref => pref.subtype_id === mapping.subtype_id
  );

  // If user preference exists, use it; otherwise use the subtype's default enabled status
  return userPreference ? userPreference.enabled : subtype.enabled;
}
