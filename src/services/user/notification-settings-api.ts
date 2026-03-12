import client from 'lib/utils/client';

// ==================== Types ====================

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
  quiet_hours_start?: string | null;
  quiet_hours_end?: string | null;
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

export interface CategoryPreferenceRequest {
  category_id: number;
  enabled: boolean;
}

export interface CategoryPreferenceResponse {
  success: boolean;
  data: {
    category_id: number;
    enabled: boolean;
    message: string;
  };
}

export interface SubtypePreferenceRequest {
  category_id: number;
  subtype_id: number;
  enabled: boolean;
}

export interface SubtypePreferenceResponse {
  success: boolean;
  data: {
    category_id: number;
    subtype_id: number;
    enabled: boolean;
    message: string;
  };
}

export interface GlobalSettingsRequest {
  in_app_notifications?: boolean;
  push_notifications?: boolean;
  email_notifications?: boolean;
  sound_enabled?: boolean;
  vibration_enabled?: boolean;
  show_preview?: boolean;
  group_notifications?: boolean;
  quiet_mode_enabled?: boolean;
  quiet_hours_start?: string;
  quiet_hours_end?: string;
  marketing_notifications?: boolean;
}

export interface GlobalSettingsResponse {
  success: boolean;
  data: GlobalSettings;
}

export interface ResetDefaultsRequest {
  category_id: number;
}

export interface ResetDefaultsResponse {
  success: boolean;
  data: {
    message: string;
  };
}

export interface NotificationPreferencesResponse {
  success: boolean;
  data: {
    preferences: UserPreference[];
    global_settings: GlobalSettings;
  };
}

export interface BulkPreferenceUpdate {
  category_id: number;
  subtype_id: number;
  enabled: boolean;
}

export interface BulkPreferenceRequest {
  updates: BulkPreferenceUpdate[];
}

export interface BulkPreferenceResponse {
  success: boolean;
  data: {
    updated_count: number;
    message: string;
  };
}

// ==================== API Functions ====================

/**
 * 1. Get All Categories and Subtypes
 * GET /notification-settings/categories
 */
export async function getNotificationCategories(): Promise<NotificationCategoriesResponse> {
  try {
    console.log('📡 API Call: getNotificationCategories', {
      endpoint: '/notification-settings/categories',
      method: 'GET'
    });

    const response = await client.get('/notification-settings/categories');
    
    console.log('✅ API Response: getNotificationCategories', {
      success: response.data.success,
      categoriesCount: response.data.data?.categories?.length || 0,
      hasGlobalSettings: !!response.data.data?.global_settings
    });

    return response.data;
  } catch (error: any) {
    console.error('❌ API Error: getNotificationCategories', {
      error: error?.message,
      response: error?.response?.data,
      status: error?.response?.status
    });
    throw error;
  }
}

/**
 * 2. Change Master Toggle (Category Level)
 * POST /notification-settings/category/preference
 */
export async function updateCategoryPreference(
  payload: CategoryPreferenceRequest
): Promise<CategoryPreferenceResponse> {
  try {
    console.log('📡 API Call: updateCategoryPreference', {
      endpoint: '/notification-settings/category/preference',
      method: 'POST',
      payload
    });

    const response = await client.post('/notification-settings/category/preference', payload);
    
    console.log('✅ API Response: updateCategoryPreference', {
      success: response.data.success,
      data: response.data.data,
      message: response.data.data?.message
    });

    return response.data;
  } catch (error: any) {
    console.error('❌ API Error: updateCategoryPreference', {
      error: error?.message,
      response: error?.response?.data,
      status: error?.response?.status,
      payload
    });
    throw error;
  }
}

/**
 * 3. Change Individual Subtype Toggle
 * POST /notification-settings/subtype/preference
 */
export async function updateSubtypePreference(
  payload: SubtypePreferenceRequest
): Promise<SubtypePreferenceResponse> {
  try {
    console.log('📡 API Call: updateSubtypePreference', {
      endpoint: '/notification-settings/subtype/preference',
      method: 'POST',
      payload
    });

    const response = await client.post('/notification-settings/subtype/preference', payload);
    
    console.log('✅ API Response: updateSubtypePreference', {
      success: response.data.success,
      data: response.data.data,
      message: response.data.data?.message
    });

    return response.data;
  } catch (error: any) {
    console.error('❌ API Error: updateSubtypePreference', {
      error: error?.message,
      response: error?.response?.data,
      status: error?.response?.status,
      payload
    });
    throw error;
  }
}

/**
 * 4. Change Global Settings
 * PATCH /notification-settings/global-settings
 */
export async function updateGlobalSettings(
  payload: GlobalSettingsRequest
): Promise<GlobalSettingsResponse> {
  try {
    const response = await client.patch('/notification-settings/global-settings', payload);
    return response.data;
  } catch (error: any) {
    console.error('Error updating global settings:', error);
    throw error;
  }
}

/**
 * 5. Reset Category to Defaults
 * POST /notification-settings/reset-defaults
 */
export async function resetCategoryDefaults(
  payload: ResetDefaultsRequest
): Promise<ResetDefaultsResponse> {
  try {
    const response = await client.post('/notification-settings/reset-defaults', payload);
    return response.data;
  } catch (error: any) {
    console.error('Error resetting category defaults:', error);
    throw error;
  }
}

/**
 * 6. Get User's Current Preferences
 * GET /notification-settings/preferences
 */
export async function getNotificationPreferences(): Promise<NotificationPreferencesResponse> {
  try {
    const response = await client.get('/notification-settings/preferences');
    return response.data;
  } catch (error: any) {
    console.error('Error fetching notification preferences:', error);
    throw error;
  }
}

/**
 * 7. Bulk Update Multiple Preferences
 * PATCH /notification-settings/preference
 */
export async function bulkUpdatePreferences(
  payload: BulkPreferenceRequest
): Promise<BulkPreferenceResponse> {
  try {
    const response = await client.patch('/notification-settings/preference', payload);
    return response.data;
  } catch (error: any) {
    console.error('Error bulk updating preferences:', error);
    throw error;
  }
}

